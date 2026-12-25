import { AuthModel } from '../models/AuthModel';
import { CartModel } from '../models/CartModel';
import { OrderModel } from '../models/OrderModel';
import type { Order, PaymentMethod } from '../models/types';
import { CheckoutView } from '../views/pages/CheckoutView';
import { mountShell, showToast } from './AppController';
import { bindAuthFormHandlers, createAuthFormState } from './AuthFormHelper';

const main = mountShell('checkout');
let confirmedOrder: Order | null = null;
const authUi = createAuthFormState();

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

  const authState = AuthModel.getState();
  const totals = CartModel.getTotals();
  main.innerHTML = CheckoutView.renderForm(items, totals, authState, authUi);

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
      showToast(updated.emailVerified ? 'Email verified!' : 'Still waiting for inbox click', updated.emailVerified ? 'success' : 'neutral');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not refresh status', 'error');
    }
  });

  const extraBox = document.getElementById('co-payment-extra');
  main.querySelectorAll<HTMLInputElement>('input[name="paymentMethod"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      extraBox?.classList.toggle('hidden', radio.value === 'cod' && radio.checked);
    });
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
      submitBtn.textContent = 'Placing order…';
    }

    const fd = new FormData(form);
    try {
      const order = await OrderModel.createOrder(
        {
          customerName: String(fd.get('customerName') || ''),
          customerEmail: String(fd.get('customerEmail') || ''),
          customerPhone: String(fd.get('customerPhone') || ''),
          addressLine: String(fd.get('addressLine') || ''),
          city: String(fd.get('city') || ''),
          state: String(fd.get('state') || ''),
          postalCode: String(fd.get('postalCode') || ''),
          deliveryNote: String(fd.get('deliveryNote') || ''),
          paymentMethod: (String(fd.get('paymentMethod') || 'upi') as PaymentMethod),
          maskedRefHint: String(fd.get('maskedRefHint') || ''),
        },
        CartModel.getItems(),
        CartModel.getTotals()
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
