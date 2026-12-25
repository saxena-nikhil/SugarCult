import {
  escapeHtml,
  formatINR,
  FREE_DELIVERY_THRESHOLD,
} from '../../models/constants';
import type { CartItem, CartTotals } from '../../models/types';
import { Icons } from '../components/Icons';

export const CartView = {
  render(items: CartItem[], totals: CartTotals, promoFeedback?: { ok: boolean; message: string } | null): string {
    if (!items.length) {
      return `
        <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-5">
          <div class="w-16 h-16 rounded-2xl bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)] mx-auto flex items-center justify-center">
            ${Icons.bag}
          </div>
          <h1 class="font-display text-3xl sm:text-4xl font-extrabold text-[var(--color-ink)]">Your shopping cart is empty</h1>
          <p class="text-base text-[var(--color-ink-muted)] max-w-md mx-auto">Add chocolates, spiced namkeen, saffron ladoos, or gift boxes to start building your snack box.</p>
          <a href="/shop.html" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[var(--color-accent-hover)] transition-colors">
            Shop Sweets & Snacks ${Icons.arrowRight}
          </a>
        </div>
      `;
    }

    const freeShipNote =
      totals.freeDeliveryRemaining > 0
        ? `Add ${formatINR(totals.freeDeliveryRemaining)} more to unlock free delivery (over ${formatINR(FREE_DELIVERY_THRESHOLD)}).`
        : 'You unlocked free pan-India delivery.';

    return `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--color-line)]">
          <div>
            <h1 class="font-display text-3xl sm:text-4xl font-extrabold text-[var(--color-ink)]">Your Cart</h1>
            <p class="text-sm text-[var(--color-ink-muted)] mt-1">${freeShipNote}</p>
          </div>
          <button type="button" id="cart-clear-btn" class="text-xs font-semibold text-[var(--color-ink-muted)] hover:text-[var(--color-danger)] underline self-start sm:self-auto cursor-pointer">
            Clear cart
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-8 items-start">
          <div class="lg:col-span-8 divide-y divide-[var(--color-line)] border-b border-[var(--color-line)]">
            ${items
              .map(
                (item) => `
              <div class="py-6 flex gap-4 sm:gap-6 items-start">
                <a href="/product.html?id=${encodeURIComponent(item.productId)}" class="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-[var(--color-surface-muted)] shrink-0">
                  <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" referrerpolicy="no-referrer" class="w-full h-full object-cover" onerror="this.style.display='none'">
                </a>

                <div class="flex-1 min-w-0">
                  <div class="flex items-start justify-between gap-3">
                    <div>
                      <a href="/product.html?id=${encodeURIComponent(item.productId)}" class="font-display text-lg font-bold text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors">${escapeHtml(item.name)}</a>
                      <p class="text-sm text-[var(--color-ink-muted)] mt-0.5">${escapeHtml(item.optionLabel)}</p>
                    </div>
                    <p class="font-mono text-base font-bold text-[var(--color-ink)] tabular-nums shrink-0">${formatINR(item.unitPrice * item.quantity)}</p>
                  </div>

                  <div class="flex items-center justify-between gap-4 mt-4">
                    <div class="inline-flex items-center border border-[var(--color-line)] bg-[var(--color-surface)] rounded-lg">
                      <button type="button" data-cart-dec="${escapeHtml(item.key)}" aria-label="Decrease quantity" class="w-9 h-9 inline-flex items-center justify-center hover:bg-[var(--color-surface-muted)] cursor-pointer">${Icons.minus}</button>
                      <span class="px-3 text-sm font-mono tabular-nums">${item.quantity}</span>
                      <button type="button" data-cart-inc="${escapeHtml(item.key)}" aria-label="Increase quantity" class="w-9 h-9 inline-flex items-center justify-center hover:bg-[var(--color-surface-muted)] cursor-pointer">${Icons.plus}</button>
                    </div>
                    <div class="flex items-center gap-4">
                      <span class="hidden sm:inline text-xs text-[var(--color-ink-muted)] font-mono tabular-nums">${formatINR(item.unitPrice)} each</span>
                      <button type="button" data-cart-remove="${escapeHtml(item.key)}" class="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink-muted)] hover:text-[var(--color-danger)] cursor-pointer">
                        ${Icons.trash} Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>

          <aside class="lg:col-span-4 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-6 space-y-5 lg:sticky lg:top-24">
            <h2 class="font-display text-xl font-bold text-[var(--color-ink)]">Order Summary</h2>

            <form id="cart-promo-form" class="space-y-2">
              <label for="cart-promo-input" class="block text-xs font-medium text-[var(--color-ink-muted)]">Promo code (try FIRSTBITE, SWEET10, or HOSTEL20)</label>
              <div class="flex gap-2">
                <input
                  id="cart-promo-input"
                  type="text"
                  value="${escapeHtml(totals.promoCode)}"
                  placeholder="Enter code"
                  class="flex-1 min-w-0 px-3 py-2 text-sm font-mono uppercase rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]"
                />
                <button type="submit" class="px-4 py-2 rounded-lg bg-[var(--color-ink)] text-white text-sm font-semibold hover:bg-[var(--color-accent)] transition-colors cursor-pointer whitespace-nowrap">
                  Apply
                </button>
              </div>
              ${
                promoFeedback
                  ? `<p class="text-xs font-medium ${promoFeedback.ok ? 'text-[var(--color-pistachio)]' : 'text-[var(--color-danger)]'}">${escapeHtml(promoFeedback.message)}</p>`
                  : ''
              }
            </form>

            <div class="space-y-2.5 text-sm pt-2 border-t border-[var(--color-line)]">
              <div class="flex justify-between text-[var(--color-ink-muted)]">
                <span>Subtotal (${totals.itemCount} items)</span>
                <span class="font-mono tabular-nums">${formatINR(totals.subtotal)}</span>
              </div>
              <div class="flex justify-between ${totals.discount > 0 ? 'text-[var(--color-pistachio)]' : 'text-[var(--color-ink-muted)]'}">
                <span>Discount${totals.promoCode ? ` (${escapeHtml(totals.promoCode)})` : ''}</span>
                <span class="font-mono tabular-nums">${totals.discount > 0 ? `-${formatINR(totals.discount)}` : '₹0'}</span>
              </div>
              <div class="flex justify-between text-[var(--color-ink-muted)]">
                <span>Delivery charge</span>
                <span class="font-mono tabular-nums">${totals.deliveryFee === 0 ? 'Free' : formatINR(totals.deliveryFee)}</span>
              </div>
              <div class="flex justify-between text-lg font-bold text-[var(--color-ink)] pt-3 border-t border-[var(--color-line)]">
                <span>Total</span>
                <span class="font-mono tabular-nums">${formatINR(totals.total)}</span>
              </div>
            </div>

            <a href="/checkout.html" class="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[var(--color-accent-hover)] transition-colors">
              Proceed to Checkout ${Icons.arrowRight}
            </a>

            <a href="/shop.html" class="block text-center text-xs font-semibold text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]">
              Continue shopping
            </a>
          </aside>
        </div>
      </div>
    `;
  },
};
