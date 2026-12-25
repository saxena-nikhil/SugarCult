import { auth } from './config';

export interface PaymentConfig {
  provider: 'razorpay';
  configured: boolean;
  keyId: string | null;
}

export interface VerifiedRazorpayPayment {
  verified: boolean;
  paymentId: string;
  orderId: string;
  paymentRef: string;
}

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (res: { error?: { description?: string } }) => void) => void;
}

type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

const API_BASE = (import.meta.env.VITE_PAYMENT_API_URL || '').trim().replace(/\/+$/, '');

function apiUrl(route: string): string {
  return `${API_BASE}${route}`;
}

let scriptPromise: Promise<void> | null = null;

function loadRazorpayCheckoutScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Checkout requires a browser environment.'));
  }
  if (window.Razorpay) {
    return Promise.resolve();
  }
  if (scriptPromise) {
    return scriptPromise;
  }
  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('Could not load Razorpay Checkout. Check your internet connection.'));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export const PaymentModel = {
  async getConfig(): Promise<PaymentConfig> {
    try {
      const res = await fetch(apiUrl('/api/payments/config'), {
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        return { provider: 'razorpay', configured: false, keyId: null };
      }
      const data = (await res.json()) as Partial<PaymentConfig>;
      return {
        provider: 'razorpay',
        configured: data.configured === true && Boolean(data.keyId),
        keyId: typeof data.keyId === 'string' ? data.keyId : null,
      };
    } catch {
      return { provider: 'razorpay', configured: false, keyId: null };
    }
  },

  async payWithRazorpay(input: {
    amountInr: number;
    receipt: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
  }): Promise<VerifiedRazorpayPayment> {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('Please sign in before paying online.');
    }

    const idToken = await user.getIdToken(true);

    // 1. Create verified Razorpay order server-side
    const createRes = await fetch(apiUrl('/api/payments/razorpay/create-order'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        amountInr: Math.round(input.amountInr),
        receipt: input.receipt,
      }),
    });

    const createData = (await createRes.json().catch(() => null)) as {
      orderId?: string;
      amount?: number;
      currency?: string;
      keyId?: string;
      error?: string;
    } | null;

    if (!createRes.ok || !createData?.orderId || !createData?.keyId) {
      throw new Error(
        createData?.error || 'Online payment gateway is not ready yet. Please choose Cash on Delivery or configure Razorpay.'
      );
    }

    // 2. Load official Razorpay Checkout.js (supports UPI apps, QR, Cards, Netbanking)
    await loadRazorpayCheckoutScript();
    const RazorpayCtor = window.Razorpay;
    if (!RazorpayCtor) {
      throw new Error('Razorpay Checkout failed to initialize.');
    }

    // 3. Open Razorpay payment modal and wait for completion or dismissal
    const paymentResponse = await new Promise<RazorpayHandlerResponse>((resolve, reject) => {
      let settled = false;
      const rzp = new RazorpayCtor({
        key: createData.keyId,
        amount: createData.amount,
        currency: createData.currency || 'INR',
        name: 'SugarCult',
        description: `Order ${input.receipt}`,
        order_id: createData.orderId,
        prefill: {
          name: input.customerName,
          email: input.customerEmail,
          contact: input.customerPhone,
        },
        theme: { color: '#c2410c' },
        modal: {
          ondismiss: () => {
            if (!settled) {
              settled = true;
              reject(new Error('Payment window closed before completion.'));
            }
          },
        },
        handler: (response: RazorpayHandlerResponse) => {
          if (!settled) {
            settled = true;
            resolve(response);
          }
        },
      });

      rzp.on('payment.failed', (failure) => {
        if (!settled) {
          settled = true;
          reject(
            new Error(
              failure?.error?.description || 'Payment failed in Razorpay. Please try again.'
            )
          );
        }
      });

      rzp.open();
    });

    // 4. Verify signature and capture status server-side before marking order Paid
    const verifyRes = await fetch(apiUrl('/api/payments/razorpay/verify'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(paymentResponse),
    });

    const verifyData = (await verifyRes.json().catch(() => null)) as
      | (VerifiedRazorpayPayment & { error?: string })
      | null;

    if (!verifyRes.ok || !verifyData?.verified || !verifyData.paymentRef) {
      throw new Error(
        verifyData?.error || 'Could not verify your payment. Please contact support with your payment ID.'
      );
    }

    return {
      verified: true,
      paymentId: verifyData.paymentId,
      orderId: verifyData.orderId,
      paymentRef: verifyData.paymentRef,
    };
  },
};
