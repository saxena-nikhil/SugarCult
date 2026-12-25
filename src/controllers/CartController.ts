import { CartModel } from '../models/CartModel';
import { CartView } from '../views/pages/CartView';
import { mountShell, showToast } from './AppController';

const main = mountShell('cart');
let promoFeedback: { ok: boolean; message: string } | null = null;

function render(): void {
  const items = CartModel.getItems();
  const totals = CartModel.getTotals();
  main.innerHTML = CartView.render(items, totals, promoFeedback);

  document.getElementById('cart-clear-btn')?.addEventListener('click', () => {
    CartModel.clear();
    promoFeedback = null;
    showToast('Cart cleared');
  });

  main.querySelectorAll<HTMLButtonElement>('[data-cart-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.cartInc || '';
      const item = CartModel.getItems().find((i) => i.key === key);
      if (item) CartModel.updateQuantity(key, item.quantity + 1);
    });
  });

  main.querySelectorAll<HTMLButtonElement>('[data-cart-dec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.cartDec || '';
      const item = CartModel.getItems().find((i) => i.key === key);
      if (item) CartModel.updateQuantity(key, item.quantity - 1);
    });
  });

  main.querySelectorAll<HTMLButtonElement>('[data-cart-remove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      CartModel.removeItem(btn.dataset.cartRemove || '');
      showToast('Item removed');
    });
  });

  const promoForm = document.getElementById('cart-promo-form') as HTMLFormElement | null;
  promoForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('cart-promo-input') as HTMLInputElement | null;
    promoFeedback = CartModel.applyPromo(input?.value || '');
    render();
  });
}

CartModel.subscribe(() => render());
render();
