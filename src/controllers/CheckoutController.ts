import { AuthModel } from '../models/AuthModel';
import { CartModel } from '../models/CartModel';
import { generateOrderNumber, OrderModel } from '../models/OrderModel';
import { PaymentModel } from '../models/PaymentModel';
import type { Order, PaymentMethod } from '../models/types';
import { CheckoutView } from '../views/pages/CheckoutView';
import { mountShell, showToast } from './AppController';
import { bindAuthFormHandlers, createAuthFormState } from './AuthFormHelper';

const main = mountShell('checkout');
let confirmedOrder: Order | null = null;
let paymentConfigured = false;
const authUi = createAuthFormState();

function captureFormValues(): Record<string, string> {
  const form = document.getElementById('checkout-form') as HTMLFormElement | null;
  if (!form) return {};
  const fd = new FormData(form);
  const values: Record<string, string> = {};
  fd.forEach((v, k) => {
    if (typeof v === 'string') values[k] = v;
  });
  return values;
}

function restoreFormValues(values: Record<string, string>): void {
  const form = document.getElementById('checkout-form') as HTMLFormElement | null;
  if (!form) return;
  Object.entries(values).forEach(([name, value]) => {
    if (!value) return;
    const field = form.elements.namedItem(name);
    if (field instanceof HTMLInputElement && field.type === 'radio') {
      const radio = form.querySelector<HTMLInputElement>(
        `input[name="${name}"][value="${value}"]`
      );
      if (radio) radio.checked = true;
    } else if (field instanceof HTMLInputElement && !field.value) {
      field.value = value;
    }
  });
}

function render(): void {
  if (confirmedOrder) {
    main.innerHTML = CheckoutView.renderConfirmation(confirmedOrder);
    return;
  }

  const items = CartModel.getItems();
  if (!items.length) {
    main.innerHTML = CheckoutView.renderEmpty();
    return;
  }

  const savedValues = captureFormValues();
  const authState = AuthModel.getState();
  const totals = CartModel.getTotals();
  main.innerHTML = CheckoutView.renderForm(items, totals, authState, authUi, paymentConfigured);
  restoreFormValues(savedValues);

  bindAuthFormHandlers(main, 'checkout', authUi, render, (msg) => showToast(msg, 'success'));

  document.getElementById('checkout-signout')?.addEventListener('click', async () => {
    authUi.error = null;
    authUi.notice = null;
    await AuthModel.logout();
  });

  document.getElementById('checkout-resend-verify')?.addEventListener('click', async () => {
    try {
      await AuthModel.sendVerificationEmail();
      showToast('Verification email sent', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to send link', 'error');
    }
  });

  document.getElementById('checkout-refresh-verify')?.addEventListener('click', async () => {
    try {
      const updated = await AuthModel.refreshUser();
      showToast(
        updated.emailVerified ? 'Email verified!' : 'Still waiting for inbox click',
        updated.emailVerified ? 'success' : 'neutral'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not refresh status', 'error');
    }
  });

  const form = document.getElementById('checkout-form') as HTMLFormElement | null;
  const errBox = document.getElementById('checkout-error');
  const submitBtn = document.getElementById('checkout-submit-btn') as HTMLButtonElement | null;

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!authState.uid) return;
    if (errBox) errBox.classList.add('hidden');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Processing…';
    }

    const fd = new FormData(form);
    const itemsNow = CartModel.getItems();
    const totalsNow = CartModel.getTotals();
    const paymentMethod = (String(fd.get('paymentMethod') || 'cod') as PaymentMethod);
    const customerName = String(fd.get('customerName') || '');
    const customerEmail = String(fd.get('customerEmail') || '');
    const customerPhone = String(fd.get('customerPhone') || '');
    const orderNumber = generateOrderNumber();

    try {
      let verifiedPaymentRef: string | undefined;

      if (paymentMethod === 'razorpay') {
        if (!paymentConfigured) {
          throw new Error(
            'Razorpay is awaiting server API keys (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET). Please choose Cash on Delivery for now or finish connecting Razorpay.'
          );
        }
        if (submitBtn) submitBtn.textContent = 'Opening Razorpay…';
        const verified = await PaymentModel.payWithRazorpay({
          amountInr: totalsNow.total,
          receipt: orderNumber,
          customerName,
          customerEmail,
          customerPhone,
        });
        verifiedPaymentRef = verified.paymentRef;
        if (submitBtn) submitBtn.textContent = 'Confirming order…';
      }

      const order = await OrderModel.createOrder(
        {
          customerName,
          customerEmail,
          customerPhone,
          addressLine: String(fd.get('addressLine') || ''),
          city: String(fd.get('city') || ''),
          state: String(fd.get('state') || ''),
          postalCode: String(fd.get('postalCode') || ''),
          deliveryNote: String(fd.get('deliveryNote') || ''),
          paymentMethod,
          orderNumber,
          verifiedPaymentRef,
        },
        itemsNow,
        totalsNow
      );
      confirmedOrder = order;
      CartModel.clear();
      showToast(`Order ${order.orderNumber} confirmed`, 'success');
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (errBox) {
        let message = err instanceof Error ? err.message : 'Unable to place order right now.';
        if (message.startsWith('{') && message.includes('Missing or insufficient permissions')) {
          message =
            'We could not verify your checkout permission just yet. Please refresh the page (or sign out and sign back in), then try placing your order again.';
        }
        errBox.textContent = message;
        errBox.classList.remove('hidden');
      }
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = `Place Order`;
      }
    }
  });
}

AuthModel.subscribe(() => render());
render();

void PaymentModel.getConfig().then((cfg) => {
  if (cfg.configured !== paymentConfigured) {
    paymentConfigured = cfg.configured;
    render();
  }
});
