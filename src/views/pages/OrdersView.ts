import { escapeHtml, formatINR } from '../../models/constants';
import type { AuthState, Order } from '../../models/types';
import { Icons } from '../components/Icons';
import { renderAuthForm, type AuthMode } from '../components/AuthFormView';

export interface OrdersAuthUi {
  mode: AuthMode;
  error: string | null;
  notice: string | null;
  prefillEmail: string;
}

export const OrdersView = {
  renderSignedOut(authUi: OrdersAuthUi): string {
    return `
      <div class="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div class="rounded-3xl bg-[var(--color-surface)] border border-[var(--color-line)] p-7 sm:p-9 space-y-5">
          <div class="text-center space-y-2">
            <h1 class="font-display text-3xl font-extrabold text-[var(--color-ink)]">Track your orders</h1>
            <p class="text-sm text-[var(--color-ink-muted)]">Sign in with the email address or Google account you used at checkout.</p>
          </div>
          ${renderAuthForm({
            prefix: 'orders',
            mode: authUi.mode,
            emailPlaceholder: 'you@yourdomain.com',
            error: authUi.error,
            notice: authUi.notice,
            prefillEmail: authUi.prefillEmail,
          })}
        </div>
      </div>
    `;
  },

  render(authState: AuthState, orders: Order[]): string {
    return `
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--color-line)]">
          <div>
            <h1 class="font-display text-3xl sm:text-4xl font-extrabold text-[var(--color-ink)]">My Orders</h1>
            <p class="text-sm text-[var(--color-ink-muted)] mt-1">${escapeHtml(authState.email || '')}</p>
          </div>
          <button type="button" id="orders-signout-btn" class="text-xs font-semibold text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] underline cursor-pointer self-start sm:self-auto">Sign out</button>
        </div>

        ${
          !orders.length
            ? `
          <div class="py-16 text-center space-y-4">
            <h2 class="font-display text-xl font-bold text-[var(--color-ink)]">No orders yet</h2>
            <p class="text-sm text-[var(--color-ink-muted)]">When you check out, your receipts and live delivery statuses will show up here.</p>
            <a href="/shop.html" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--color-accent)] text-white text-sm font-semibold">Shop Now ${Icons.arrowRight}</a>
          </div>
        `
            : `
          <div class="divide-y divide-[var(--color-line)] mt-2">
            ${orders
              .map(
                (o) => `
              <article class="py-6 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <div class="flex items-center gap-3 text-sm">
                    <span class="font-mono font-bold text-[var(--color-ink)]">${escapeHtml(o.orderNumber)}</span>
                    <span aria-hidden="true" class="text-[var(--color-line)]">·</span>
                    <span class="capitalize font-medium text-[var(--color-ink)]">${escapeHtml(o.orderStatus)}</span>
                    <span aria-hidden="true" class="text-[var(--color-line)]">·</span>
                    <span class="capitalize font-medium ${o.paymentStatus === 'paid' ? 'text-[var(--color-pistachio)]' : o.paymentStatus === 'failed' || o.paymentStatus === 'refunded' ? 'text-[var(--color-danger)]' : 'text-[var(--color-turmeric)]'}">Payment: ${escapeHtml(o.paymentStatus)}</span>
                  </div>
                  <span class="font-mono text-base font-bold tabular-nums">${formatINR(o.total)}</span>
                </div>

                <div class="text-sm text-[var(--color-ink-muted)] space-y-1">
                  <p>${o.items.map((i) => `${escapeHtml(i.name)} (${escapeHtml(i.optionLabel)} × ${i.quantity})`).join(', ')}</p>
                  <p class="text-xs">Ref: <span class="font-mono">${escapeHtml(o.paymentRef)}</span> · Ship to ${escapeHtml(o.city)}, ${escapeHtml(o.state)}</p>
                </div>
              </article>
            `
              )
              .join('')}
          </div>
        `
        }
      </div>
    `;
  },
};
