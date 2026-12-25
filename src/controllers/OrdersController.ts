import { AuthModel } from '../models/AuthModel';
import { OrderModel } from '../models/OrderModel';
import type { Order } from '../models/types';
import { OrdersView } from '../views/pages/OrdersView';
import { mountShell, showToast } from './AppController';
import { bindAuthFormHandlers, createAuthFormState } from './AuthFormHelper';

const main = mountShell('orders');
let orders: Order[] = [];
const authUi = createAuthFormState();

function renderSignedOut(): void {
  main.innerHTML = OrdersView.renderSignedOut(authUi);
  bindAuthFormHandlers(main, 'orders', authUi, renderSignedOut, (msg) =>
    showToast(msg, 'success')
  );
}

async function loadAndRender(): Promise<void> {
  const authState = AuthModel.getState();
  if (!authState.ready) return;
  if (!authState.uid) {
    renderSignedOut();
    return;
  }

  try {
    orders = await OrderModel.listMyOrders(authState.uid);
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Could not load orders', 'error');
    orders = [];
  }

  main.innerHTML = OrdersView.render(authState, orders);
  document.getElementById('orders-signout-btn')?.addEventListener('click', async () => {
    await AuthModel.logout();
  });
}

AuthModel.subscribe(() => {
  void loadAndRender();
});
