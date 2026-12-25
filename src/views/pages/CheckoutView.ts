import { escapeHtml, formatINR } from '../../models/constants';
import type { AuthState, CartItem, CartTotals, Order } from '../../models/types';
import { Icons } from '../components/Icons';
import { renderAuthForm, type AuthMode } from '../components/AuthFormView';

export interface CheckoutAuthUi {
  mode: AuthMode;
  error: string | null;
  notice: string | null;
  prefillEmail: string;
}

export const CheckoutView = {
  renderEmpty(): string {
    return `
      <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-5">
        <h1 class="font-display text-3xl font-extrabold text-[var(--color-ink)]">Nothing to check out yet</h1>
        <p class="text-base text-[var(--color-ink-muted)]">Your bag is empty. Add your favorite treats before heading to checkout.</p>
        <a href="/shop.html" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[var(--color-accent-hover)] transition-colors">
          Browse Shop ${Icons.arrowRight}
        </a>
      </div>
    `;
  },

  renderForm(items: CartItem[], totals: CartTotals, authState: AuthState, authUi: CheckoutAuthUi): string {
    const signInGate = !authState.uid
      ? `
        <div class="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 mb-6 space-y-4">
          <div>
            <p class="font-display font-bold text-lg text-[var(--color-ink)]">Sign in to place & track your order</p>
            <p class="text-sm text-[var(--color-ink-muted)] mt-0.5">Use your own email address or Google so delivery details and receipts stay strictly private to your account.</p>
          </div>
          ${renderAuthForm({
            prefix: 'checkout',
            mode: authUi.mode,
            emailPlaceholder: 'you@yourdomain.com',
            error: authUi.error,
            notice: authUi.notice,
            prefillEmail: authUi.prefillEmail,
          })}
        </div>
      `
      : !authState.emailVerified
      ? `
        <div class="rounded-2xl border border-[#f5d0a9] bg-[#fff8ef] px-4 py-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
          <div>
            <p class="font-semibold text-[var(--color-ink)]">Verify ${escapeHtml(authState.email || '')} to complete checkout</p>
            <p class="text-xs text-[var(--color-ink-muted)] mt-0.5">Click the link sent to your inbox, then tap "I've verified".</p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" id="checkout-refresh-verify" class="px-3 py-1.5 rounded-lg bg-[var(--color-ink)] text-white text-xs font-semibold cursor-pointer">I've verified</button>
            <button type="button" id="checkout-resend-verify" class="px-3 py-1.5 rounded-lg border border-[var(--color-line)] bg-white text-xs font-semibold cursor-pointer">Resend</button>
            <button type="button" id="checkout-signout" class="text-xs font-semibold text-[var(--color-ink-muted)] underline cursor-pointer">Sign out</button>
          </div>
        </div>
      `
      : `
        <div class="rounded-xl bg-[var(--color-surface-muted)] px-4 py-3 mb-6 flex items-center justify-between gap-3 text-sm">
          <span class="text-[var(--color-ink)] truncate">Signed in as <strong>${escapeHtml(authState.email || authState.displayName || '')}</strong></span>
          <button type="button" id="checkout-signout" class="text-xs font-semibold text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] underline whitespace-nowrap cursor-pointer">Switch account</button>
        </div>
      `;

    return `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
        <div class="mb-8">
          <a href="/cart.html" class="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] mb-3">
            ${Icons.arrowLeft} Back to Cart
          </a>
          <h1 class="font-display text-3xl sm:text-4xl font-extrabold text-[var(--color-ink)]">Secure Checkout</h1>
          <p class="text-sm text-[var(--color-ink-muted)] mt-1 inline-flex items-center gap-1.5">
            ${Icons.lock} Zero raw card numbers, CVVs, or payment PINs are stored or transmitted.
          </p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div class="lg:col-span-7">
            ${signInGate}

            <form id="checkout-form" class="space-y-6 bg-[var(--color-surface)] border border-[var(--color-line)] rounded-2xl p-6 sm:p-8">
              <div>
                <h2 class="font-display text-xl font-bold text-[var(--color-ink)] mb-4">Delivery Details</h2>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label for="co-name" class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Full name</label>
                    <input id="co-name" name="customerName" type="text" required minlength="2" maxlength="100" value="${escapeHtml(authState.displayName || '')}" class="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" placeholder="Aanya Sharma" />
                  </div>
                  <div>
                    <label for="co-email" class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Email address</label>
                    <input id="co-email" name="customerEmail" type="email" required maxlength="160" value="${escapeHtml(authState.email || '')}" class="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" placeholder="you@example.com" />
                  </div>
                  <div>
                    <label for="co-phone" class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Mobile number</label>
                    <input id="co-phone" name="customerPhone" type="tel" required minlength="7" maxlength="20" class="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" placeholder="+91 98765 43210" />
                  </div>
                  <div>
                    <label for="co-postal" class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">PIN / Postal code</label>
                    <input id="co-postal" name="postalCode" type="text" required minlength="4" maxlength="16" class="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" placeholder="560001" />
                  </div>
                  <div class="sm:col-span-2">
                    <label for="co-address" class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Flat, street & landmark</label>
                    <input id="co-address" name="addressLine" type="text" required minlength="5" maxlength="240" class="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" placeholder="42 Indiranagar 12th Main, near metro station" />
                  </div>
                  <div>
                    <label for="co-city" class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">City</label>
                    <input id="co-city" name="city" type="text" required minlength="2" maxlength="80" class="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" placeholder="Bengaluru" />
                  </div>
                  <div>
                    <label for="co-state" class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">State</label>
                    <input id="co-state" name="state" type="text" required minlength="2" maxlength="80" class="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" placeholder="Karnataka" />
                  </div>
                  <div class="sm:col-span-2">
                    <label for="co-note" class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Gift message or delivery note (optional)</label>
                    <input id="co-note" name="deliveryNote" type="text" maxlength="240" class="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" placeholder="Leave with security gate, or add a birthday note" />
                  </div>
                </div>
              </div>

              <div class="pt-5 border-t border-[var(--color-line)] space-y-4">
                <h2 class="font-display text-xl font-bold text-[var(--color-ink)]">Payment Method</h2>

                <div class="space-y-2.5">
                  <label class="flex items-start gap-3 p-4 rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] cursor-pointer has-[:checked]:border-[var(--color-ink)] has-[:checked]:bg-[var(--color-surface)]">
                    <input type="radio" name="paymentMethod" value="upi" checked class="mt-1 accent-[var(--color-accent)]" />
                    <div class="flex-1">
                      <p class="text-sm font-semibold text-[var(--color-ink)]">UPI Instant Pay (Simulated)</p>
                      <p class="text-xs text-[var(--color-ink-muted)] mt-0.5">Generates a verified demo payment reference without storing banking credentials.</p>
                    </div>
                  </label>

                  <label class="flex items-start gap-3 p-4 rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] cursor-pointer has-[:checked]:border-[var(--color-ink)] has-[:checked]:bg-[var(--color-surface)]">
                    <input type="radio" name="paymentMethod" value="card_demo" class="mt-1 accent-[var(--color-accent)]" />
                    <div class="flex-1">
                      <p class="text-sm font-semibold text-[var(--color-ink)]">Card Tokenized Checkout (Demo)</p>
                      <p class="text-xs text-[var(--color-ink-muted)] mt-0.5">Do not enter real card numbers. Only a non-sensitive confirmation token is saved.</p>
                    </div>
                  </label>

                  <label class="flex items-start gap-3 p-4 rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] cursor-pointer has-[:checked]:border-[var(--color-ink)] has-[:checked]:bg-[var(--color-surface)]">
                    <input type="radio" name="paymentMethod" value="cod" class="mt-1 accent-[var(--color-accent)]" />
                    <div class="flex-1">
                      <p class="text-sm font-semibold text-[var(--color-ink)]">Cash on Delivery (COD)</p>
                      <p class="text-xs text-[var(--color-ink-muted)] mt-0.5">Pay when your box arrives. Order payment status starts as Pending.</p>
                    </div>
                  </label>
                </div>

                <div id="co-payment-extra" class="rounded-xl bg-[var(--color-surface-muted)] p-4">
                  <label for="co-ref-hint" class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Optional demo label (e.g. handle name or last 4 digits — never a real password/CVV)</label>
                  <input id="co-ref-hint" name="maskedRefHint" type="text" maxlength="24" placeholder="name@upi or 4242" class="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[var(--color-line)] bg-white" />
                </div>
              </div>

              <div id="checkout-error" class="hidden rounded-xl bg-[#fef3f2] border border-[#fecdca] text-[var(--color-danger)] px-4 py-3 text-sm"></div>

              <button
                type="submit"
                id="checkout-submit-btn"
                ${!authState.uid || !authState.emailVerified ? 'disabled' : ''}
                class="w-full py-3.5 px-6 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  !authState.uid || !authState.emailVerified
                    ? 'bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)] cursor-not-allowed'
                    : 'bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)]'
                }"
              >
                ${!authState.uid ? 'Sign in above to place order' : !authState.emailVerified ? 'Verify email above to place order' : `Place Order · ${formatINR(totals.total)}`}
              </button>
            </form>
          </div>

          <aside class="lg:col-span-5 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-6 space-y-5 lg:sticky lg:top-24">
            <h2 class="font-display text-xl font-bold text-[var(--color-ink)]">Summary (${totals.itemCount} items)</h2>
            <div class="divide-y divide-[var(--color-line)] max-h-80 overflow-y-auto pr-1">
              ${items
                .map(
                  (i) => `
                <div class="py-3 flex gap-3 items-center">
                  <img src="${escapeHtml(i.image)}" alt="${escapeHtml(i.name)}" referrerpolicy="no-referrer" class="w-14 h-14 rounded-lg object-cover bg-[var(--color-surface-muted)] shrink-0" onerror="this.style.display='none'">
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-semibold text-[var(--color-ink)] truncate">${escapeHtml(i.name)}</p>
                    <p class="text-xs text-[var(--color-ink-muted)]">${escapeHtml(i.optionLabel)} · Qty ${i.quantity}</p>
                  </div>
                  <span class="font-mono text-sm font-semibold tabular-nums shrink-0">${formatINR(i.unitPrice * i.quantity)}</span>
                </div>
              `
                )
                .join('')}
            </div>

            <div class="space-y-2 text-sm pt-3 border-t border-[var(--color-line)]">
              <div class="flex justify-between text-[var(--color-ink-muted)]">
                <span>Subtotal</span>
                <span class="font-mono tabular-nums">${formatINR(totals.subtotal)}</span>
              </div>
              ${
                totals.discount > 0
                  ? `<div class="flex justify-between text-[var(--color-pistachio)]">
                      <span>Discount (${escapeHtml(totals.promoCode)})</span>
                      <span class="font-mono tabular-nums">-${formatINR(totals.discount)}</span>
                    </div>`
                  : ''
              }
              <div class="flex justify-between text-[var(--color-ink-muted)]">
                <span>Delivery</span>
                <span class="font-mono tabular-nums">${totals.deliveryFee === 0 ? 'Free' : formatINR(totals.deliveryFee)}</span>
              </div>
              <div class="flex justify-between text-lg font-bold text-[var(--color-ink)] pt-3 border-t border-[var(--color-line)]">
                <span>Total Due</span>
                <span class="font-mono tabular-nums">${formatINR(totals.total)}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    `;
  },

  renderConfirmation(order: Order): string {
    const methodLabel =
      order.paymentMethod === 'cod'
        ? 'Cash on Delivery'
        : order.paymentMethod === 'upi'
        ? 'UPI (Simulated)'
        : 'Card Token (Demo)';

    return `
      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div class="rounded-3xl bg-[var(--color-surface)] border border-[var(--color-line)] p-8 sm:p-10 space-y-6">
          <div class="w-12 h-12 rounded-2xl bg-[#eaf4ee] text-[var(--color-pistachio)] flex items-center justify-center">
            ${Icons.check}
          </div>
          <div>
            <p class="text-sm font-medium text-[var(--color-pistachio)]">Order confirmed</p>
            <h1 class="font-display text-3xl sm:text-4xl font-extrabold text-[var(--color-ink)] mt-1">
              Thanks, ${escapeHtml(order.customerName.split(' ')[0])}!
            </h1>
            <p class="text-base text-[var(--color-ink-muted)] mt-2">
              Order <strong class="font-mono text-[var(--color-ink)]">${escapeHtml(order.orderNumber)}</strong> is queued for fresh packing.
            </p>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-y border-[var(--color-line)] text-sm">
            <div>
              <p class="text-xs text-[var(--color-ink-muted)]">Order Status</p>
              <p class="font-semibold capitalize text-[var(--color-ink)] mt-0.5">${escapeHtml(order.orderStatus)}</p>
            </div>
            <div>
              <p class="text-xs text-[var(--color-ink-muted)]">Payment Status</p>
              <p class="font-semibold capitalize ${order.paymentStatus === 'paid' ? 'text-[var(--color-pistachio)]' : 'text-[var(--color-turmeric)]'} mt-0.5">${escapeHtml(order.paymentStatus)}</p>
            </div>
            <div>
              <p class="text-xs text-[var(--color-ink-muted)]">Method</p>
              <p class="font-semibold text-[var(--color-ink)] mt-0.5">${methodLabel}</p>
            </div>
            <div>
              <p class="text-xs text-[var(--color-ink-muted)]">Reference</p>
              <p class="font-mono text-xs font-semibold text-[var(--color-ink)] mt-1">${escapeHtml(order.paymentRef)}</p>
            </div>
          </div>

          <div class="space-y-2.5 text-sm">
            <h2 class="font-display font-bold text-base text-[var(--color-ink)]">Items</h2>
            ${order.items
              .map(
                (i) => `
              <div class="flex justify-between gap-4">
                <span class="text-[var(--color-ink)]">${escapeHtml(i.name)} <span class="text-[var(--color-ink-muted)]">(${escapeHtml(i.optionLabel)} × ${i.quantity})</span></span>
                <span class="font-mono tabular-nums">${formatINR(i.unitPrice * i.quantity)}</span>
              </div>
            `
              )
              .join('')}
            <div class="flex justify-between font-bold text-base pt-3 border-t border-[var(--color-line)]">
              <span>Total</span>
              <span class="font-mono tabular-nums">${formatINR(order.total)}</span>
            </div>
          </div>

          <div class="text-sm text-[var(--color-ink-muted)]">
            <strong class="text-[var(--color-ink)]">Shipping to:</strong> ${escapeHtml(order.addressLine)}, ${escapeHtml(order.city)}, ${escapeHtml(order.state)} ${escapeHtml(order.postalCode)}
          </div>

          <div class="flex flex-wrap gap-3 pt-2">
            <a href="/orders.html" class="px-5 py-2.5 rounded-xl bg-[var(--color-ink)] text-white text-sm font-semibold hover:bg-[var(--color-accent)] transition-colors">View My Orders</a>
            <a href="/shop.html" class="px-5 py-2.5 rounded-xl border border-[var(--color-line)] text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-ink)] transition-colors">Keep Shopping</a>
          </div>
        </div>
      </div>
    `;
  },
};
