import { AuthModel } from '../models/AuthModel';
import { OrderModel } from '../models/OrderModel';
import type { Order } from '../models/types';
import { OrdersView } from '../views/pages/OrdersView';
import { mountShell, showToast } from './AppController';

const main = mountShell('orders');
let orders: Order[] = [];

async function loadAndRender(): Promise<void> {
  const authState = AuthModel.getState();
  if (!authState.ready) return;
  if (!authState.uid) {
    main.innerHTML = OrdersView.renderSignedOut();
    document.getElementById('orders-signin-btn')?.addEventListener('click', async () => {
      try {
        await AuthModel.signInWithGoogle();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Sign-in cancelled', 'error');
      }
    });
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
