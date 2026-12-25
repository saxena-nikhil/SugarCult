import {
  BRAND_NAME,
  escapeHtml,
  formatINR,
  FREE_DELIVERY_THRESHOLD,
  LOGO_HEADER_IMAGE,
  SITE_DOMAIN,
} from '../../models/constants';
import type { CartItem, CartTotals } from '../../models/types';
import { Icons } from './Icons';

export type NavKey =
  | 'home'
  | 'shop'
  | 'about'
  | 'faq'
  | 'contact'
  | 'admin'
  | 'orders'
  | 'cart'
  | 'checkout'
  | 'delivery'
  | 'privacy';

const NAV_LINKS: { key: NavKey; label: string; href: string }[] = [
  { key: 'shop', label: 'Shop', href: '/shop.html' },
  { key: 'about', label: 'About', href: '/about.html' },
  { key: 'faq', label: 'FAQ', href: '/faq.html' },
  { key: 'contact', label: 'Contact', href: '/contact.html' },
  { key: 'admin', label: 'Admin', href: '/admin.html' },
];

export const LayoutView = {
  renderPromoBar(dismissed: boolean): string {
    if (dismissed) return '';
    return `
      <div id="promo-banner" class="bg-[var(--color-ink)] text-[#fbf9f6] text-xs h-9 flex items-center justify-center px-10 relative">
        <span class="truncate">Free delivery over ${formatINR(FREE_DELIVERY_THRESHOLD)} · Use code <strong class="font-mono tracking-wide">FIRSTBITE</strong> for 15% off</span>
        <button
          id="dismiss-promo-btn"
          type="button"
          aria-label="Dismiss announcement"
          class="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#fbf9f6]/75 hover:text-white cursor-pointer"
        >${Icons.close}</button>
      </div>
    `;
  },

  renderHeader(active: NavKey, itemCount: number): string {
    const linksHtml = NAV_LINKS.map((link) => {
      const isCurrent = active === link.key;
      return `
        <a
          href="${link.href}"
          ${isCurrent ? 'aria-current="page"' : ''}
          class="link-underline whitespace-nowrap shrink-0 text-sm font-medium transition-colors ${
            isCurrent
              ? 'text-[var(--color-ink)]'
              : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
          }"
        >${link.label}</a>
      `;
    }).join('');

    return `
      <header class="sticky top-0 z-40 bg-[var(--color-canvas)]/95 backdrop-blur-sm border-b border-[var(--color-line)]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a href="/index.html" aria-label="${BRAND_NAME} home" class="inline-flex items-center shrink-0">
            <img src="${LOGO_HEADER_IMAGE}" alt="${BRAND_NAME}" class="h-11 sm:h-12 w-auto object-contain select-none" />
          </a>

          <nav aria-label="Main navigation" class="hidden md:flex items-center gap-7">
            ${linksHtml}
          </nav>

          <div class="flex items-center gap-3 shrink-0">
            <button
              id="open-cart-drawer-btn"
              type="button"
              aria-label="Open shopping cart"
              class="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[var(--color-ink)] text-white hover:bg-[var(--color-accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              ${Icons.bag}
              <span>Cart (<span id="header-cart-count" class="tabular-nums">${itemCount}</span>)</span>
            </button>

            <button
              id="mobile-menu-toggle"
              type="button"
              aria-label="Open menu"
              aria-expanded="false"
              class="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
            >${Icons.menu}</button>
          </div>
        </div>
      </header>

      <div id="mobile-nav-overlay" class="fixed inset-0 z-50 hidden">
        <div class="absolute inset-0 bg-black/40" data-close-mobile-nav></div>
        <aside class="absolute right-0 top-0 bottom-0 w-72 max-w-[85vw] bg-[var(--color-surface)] p-6 flex flex-col justify-between shadow-2xl">
          <div>
            <div class="flex items-center justify-between pb-5 border-b border-[var(--color-line)]">
              <img src="${LOGO_HEADER_IMAGE}" alt="${BRAND_NAME}" class="h-9 w-auto object-contain select-none" />
              <button type="button" data-close-mobile-nav aria-label="Close menu" class="w-10 h-10 inline-flex items-center justify-center rounded-lg hover:bg-[var(--color-surface-muted)] cursor-pointer">${Icons.close}</button>
            </div>
            <nav class="flex flex-col gap-1 py-5">
              <a href="/index.html" class="py-3 px-2 text-base font-medium text-[var(--color-ink)] border-b border-[var(--color-line)]/60">Home</a>
              ${NAV_LINKS.map(
                (l) => `<a href="${l.href}" class="py-3 px-2 text-base font-medium ${active === l.key ? 'text-[var(--color-accent)]' : 'text-[var(--color-ink)]'} border-b border-[var(--color-line)]/60">${l.label}</a>`
              ).join('')}
              <a href="/orders.html" class="py-3 px-2 text-base font-medium text-[var(--color-ink)] border-b border-[var(--color-line)]/60">My Orders</a>
              <a href="/cart.html" class="py-3 px-2 text-base font-medium text-[var(--color-ink)]">Full Cart</a>
            </nav>
          </div>
          <div class="text-xs text-[var(--color-ink-muted)] space-y-2 pt-4 border-t border-[var(--color-line)]">
            <p>Small-batch chocolate, namkeen, ladoo & mithai delivered fresh.</p>
            <a href="/delivery-returns.html" class="block underline">Delivery & Returns</a>
            <a href="/privacy.html" class="block underline">Privacy Policy</a>
          </div>
        </aside>
      </div>
    `;
  },

  renderCartDrawer(items: CartItem[], totals: CartTotals): string {
    const itemsHtml = items.length
      ? items
          .map(
            (item) => `
          <div class="flex gap-3.5 py-4 border-b border-[var(--color-line)]">
            <div class="w-20 h-20 rounded-lg overflow-hidden bg-[var(--color-surface-muted)] shrink-0">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" referrerpolicy="no-referrer" class="w-full h-full object-cover" onerror="this.style.display='none'">
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <a href="/product.html?id=${encodeURIComponent(item.productId)}" class="text-sm font-semibold text-[var(--color-ink)] leading-snug hover:text-[var(--color-accent)] truncate">${escapeHtml(item.name)}</a>
                <button type="button" data-drawer-remove="${escapeHtml(item.key)}" aria-label="Remove ${escapeHtml(item.name)}" class="text-[var(--color-ink-muted)] hover:text-[var(--color-danger)] p-1 cursor-pointer shrink-0">${Icons.trash}</button>
              </div>
              <p class="text-xs text-[var(--color-ink-muted)] mt-0.5">${escapeHtml(item.optionLabel)}</p>
              <div class="flex items-center justify-between mt-3">
                <div class="inline-flex items-center border border-[var(--color-line)] rounded-md">
                  <button type="button" data-drawer-dec="${escapeHtml(item.key)}" aria-label="Decrease quantity" class="w-8 h-8 inline-flex items-center justify-center hover:bg-[var(--color-surface-muted)] cursor-pointer">${Icons.minus}</button>
                  <span class="px-2.5 text-xs font-mono tabular-nums">${item.quantity}</span>
                  <button type="button" data-drawer-inc="${escapeHtml(item.key)}" aria-label="Increase quantity" class="w-8 h-8 inline-flex items-center justify-center hover:bg-[var(--color-surface-muted)] cursor-pointer">${Icons.plus}</button>
                </div>
                <span class="text-sm font-semibold tabular-nums font-mono">${formatINR(item.unitPrice * item.quantity)}</span>
              </div>
            </div>
          </div>
        `
          )
          .join('')
      : `
        <div class="py-16 text-center space-y-4">
          <div class="w-12 h-12 rounded-full bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)] mx-auto flex items-center justify-center">
            ${Icons.bag}
          </div>
          <div>
            <p class="font-display font-bold text-lg text-[var(--color-ink)]">Your bag is empty</p>
            <p class="text-sm text-[var(--color-ink-muted)] mt-1">Stock up on rose chocolate bark, crispy namkeen, or saffron ladoos.</p>
          </div>
          <a href="/shop.html" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[var(--color-accent-hover)] transition-colors">
            Shop Snacks ${Icons.arrowRight}
          </a>
        </div>
      `;

    const freeShipText =
      totals.subtotal === 0
        ? `Free delivery on orders over ${formatINR(FREE_DELIVERY_THRESHOLD)}`
        : totals.freeDeliveryRemaining > 0
        ? `Add ${formatINR(totals.freeDeliveryRemaining)} more for free delivery`
        : 'Free delivery unlocked';

    return `
      <div id="cart-drawer-overlay" class="fixed inset-0 z-50 hidden">
        <div class="absolute inset-0 bg-black/45" data-close-cart-drawer></div>
        <aside class="drawer-panel absolute right-0 top-0 bottom-0 w-full max-w-md bg-[var(--color-surface)] flex flex-col shadow-2xl">
          <div class="px-6 py-4 border-b border-[var(--color-line)] flex items-center justify-between">
            <div>
              <h2 class="font-display text-lg font-bold text-[var(--color-ink)]">Your Bag</h2>
              <p class="text-xs text-[var(--color-ink-muted)]">${freeShipText}</p>
            </div>
            <button type="button" data-close-cart-drawer aria-label="Close bag" class="w-10 h-10 inline-flex items-center justify-center rounded-lg hover:bg-[var(--color-surface-muted)] cursor-pointer">${Icons.close}</button>
          </div>

          <div class="flex-1 overflow-y-auto px-6">
            ${itemsHtml}
          </div>

          ${
            items.length
              ? `
            <div class="border-t border-[var(--color-line)] px-6 py-5 bg-[var(--color-canvas)] space-y-3">
              <div class="space-y-1.5 text-sm">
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
                <div class="flex justify-between text-base font-bold text-[var(--color-ink)] pt-2 border-t border-[var(--color-line)]">
                  <span>Total</span>
                  <span class="font-mono tabular-nums">${formatINR(totals.total)}</span>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-3 pt-1">
                <a href="/cart.html" class="inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-[var(--color-line)] bg-white text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-ink)] transition-colors whitespace-nowrap">
                  View Cart
                </a>
                <a href="/checkout.html" class="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[var(--color-accent-hover)] transition-colors whitespace-nowrap">
                  Checkout
                </a>
              </div>
            </div>
          `
              : ''
          }
        </aside>
      </div>
    `;
  },

  renderFooter(): string {
    return `
      <footer class="border-t border-[var(--color-line)] bg-[var(--color-ink)] text-[#f7f2ec] mt-20">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div class="md:col-span-4 space-y-4">
              <a href="/index.html" class="font-display text-2xl font-extrabold tracking-tight text-white">${BRAND_NAME}</a>
              <p class="text-sm text-[#cfc4ba] leading-relaxed max-w-xs">
                Small-batch chocolates, crunchy namkeen, hand-rolled ladoos, and modern Indian sweets crafted fresh for snackers who care about real ingredients.
              </p>
              <div class="flex items-center gap-3 pt-1">
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="${BRAND_NAME} on Instagram" class="w-9 h-9 rounded-lg border border-white/15 inline-flex items-center justify-center text-[#f7f2ec] hover:border-white/50 transition-colors">${Icons.instagram}</a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="${BRAND_NAME} on YouTube" class="w-9 h-9 rounded-lg border border-white/15 inline-flex items-center justify-center text-[#f7f2ec] hover:border-white/50 transition-colors">${Icons.youtube}</a>
                <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="${BRAND_NAME} on X" class="w-9 h-9 rounded-lg border border-white/15 inline-flex items-center justify-center text-[#f7f2ec] hover:border-white/50 transition-colors">${Icons.xSocial}</a>
              </div>
            </div>

            <div class="md:col-span-2 space-y-3">
              <h3 class="text-sm font-semibold text-white">Shop</h3>
              <ul class="space-y-2 text-sm text-[#cfc4ba]">
                <li><a href="/shop.html?category=chocolate" class="hover:text-white transition-colors">Chocolate</a></li>
                <li><a href="/shop.html?category=namkeen" class="hover:text-white transition-colors">Namkeen</a></li>
                <li><a href="/shop.html?category=ladoo" class="hover:text-white transition-colors">Ladoo</a></li>
                <li><a href="/shop.html?category=sweets" class="hover:text-white transition-colors">Sweets</a></li>
                <li><a href="/shop.html?category=gift-boxes" class="hover:text-white transition-colors">Gift Boxes</a></li>
              </ul>
            </div>

            <div class="md:col-span-3 space-y-3">
              <h3 class="text-sm font-semibold text-white">Company & Support</h3>
              <ul class="space-y-2 text-sm text-[#cfc4ba]">
                <li><a href="/about.html" class="hover:text-white transition-colors">About Our Kitchen</a></li>
                <li><a href="/contact.html" class="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="/faq.html" class="hover:text-white transition-colors">FAQ</a></li>
                <li><a href="/delivery-returns.html" class="hover:text-white transition-colors">Delivery & Returns</a></li>
                <li><a href="/privacy.html" class="hover:text-white transition-colors">Privacy Policy</a></li>
              </ul>
            </div>

            <div class="md:col-span-3 space-y-3">
              <h3 class="text-sm font-semibold text-white">Orders & Staff</h3>
              <ul class="space-y-2 text-sm text-[#cfc4ba]">
                <li><a href="/cart.html" class="hover:text-white transition-colors">Shopping Cart</a></li>
                <li><a href="/checkout.html" class="hover:text-white transition-colors">Checkout</a></li>
                <li><a href="/orders.html" class="hover:text-white transition-colors">My Orders</a></li>
                <li><a href="/admin.html" class="hover:text-white transition-colors">Staff Admin</a></li>
              </ul>
              <p class="text-xs text-[#a89b90] pt-2">Freshly packed in Bengaluru & Mumbai. Ships pan-India.</p>
            </div>
          </div>

          <div class="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#a89b90]">
            <p>© ${new Date().getFullYear()} ${SITE_DOMAIN}. All rights reserved.</p>
            <p>100% vegetarian kitchen · No sensitive payment data stored.</p>
          </div>
        </div>
      </footer>
      <div id="toast-region" aria-live="polite" class="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-xs w-full pointer-events-none"></div>
    `;
  },
};
