import {
  CATEGORY_LABEL_MAP,
  escapeHtml,
  formatINR,
  FREE_DELIVERY_THRESHOLD,
} from '../../models/constants';
import type { Product, ProductOption } from '../../models/types';
import { Icons } from '../components/Icons';
import { renderProductCard } from '../components/ProductCardView';

export const ProductDetailView = {
  renderNotFound(): string {
    return `
      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-5">
        <h1 class="font-display text-3xl font-extrabold text-[var(--color-ink)]">We couldn't find that treat</h1>
        <p class="text-base text-[var(--color-ink-muted)]">It may have been unpublished or moved to a seasonal drop.</p>
        <a href="/shop.html" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[var(--color-accent-hover)] transition-colors">
          ${Icons.arrowLeft} Back to Shop
        </a>
      </div>
    `;
  },

  render(
    product: Product,
    selectedOptionIndex: number,
    selectedImageIndex: number,
    quantity: number,
    related: Product[]
  ): string {
    const options: ProductOption[] = product.options.length
      ? product.options
      : [{ label: product.weightLabel || 'Standard Pack', priceDelta: 0, stock: product.stock }];
    const activeOpt = options[selectedOptionIndex] || options[0];
    const activePrice = Math.max(0, product.price + (activeOpt.priceDelta || 0));
    const maxStock = Math.max(0, Math.min(product.stock, activeOpt.stock || product.stock));
    const activeImg = product.images[selectedImageIndex] || product.images[0] || '';

    return `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-24 lg:pb-14">
        <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs text-[var(--color-ink-muted)] mb-6">
          <a href="/index.html" class="hover:text-[var(--color-ink)]">Home</a>
          <span aria-hidden="true">/</span>
          <a href="/shop.html?category=${product.category}" class="hover:text-[var(--color-ink)]">${escapeHtml(CATEGORY_LABEL_MAP[product.category])}</a>
          <span aria-hidden="true">/</span>
          <span class="text-[var(--color-ink)] truncate">${escapeHtml(product.name)}</span>
        </nav>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div class="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
            <div class="aspect-[4/3] rounded-2xl overflow-hidden bg-[var(--color-surface-muted)] border border-[var(--color-line)] relative">
              <img
                id="pdp-main-image"
                src="${escapeHtml(activeImg)}"
                alt="${escapeHtml(product.name)}"
                referrerPolicy="no-referrer"
                class="w-full h-full object-cover"
                onerror="this.style.display='none'"
              />
            </div>

            ${
              product.images.length > 1
                ? `
              <div class="flex gap-3 overflow-x-auto pb-1">
                ${product.images
                  .map(
                    (img, idx) => `
                  <button
                    type="button"
                    data-pdp-img="${idx}"
                    aria-label="View photo ${idx + 1}"
                    class="w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-colors ${
                      idx === selectedImageIndex
                        ? 'border-[var(--color-accent)]'
                        : 'border-transparent hover:border-[var(--color-line)]'
                    }"
                  >
                    <img src="${escapeHtml(img)}" alt="${escapeHtml(product.name)} thumbnail ${idx + 1}" referrerpolicy="no-referrer" class="w-full h-full object-cover">
                  </button>
                `
                  )
                  .join('')}
              </div>
            `
                : ''
            }
          </div>

          <div class="lg:col-span-5 space-y-6">
            <div>
              <div class="flex items-center gap-2 text-xs text-[var(--color-ink-muted)] mb-2">
                <span>${escapeHtml(CATEGORY_LABEL_MAP[product.category])}</span>
                ${
                  product.badge
                    ? `<span aria-hidden="true">·</span><span class="text-[var(--color-accent)] font-semibold">${escapeHtml(product.badge)}</span>`
                    : ''
                }
              </div>
              <h1 class="font-display text-3xl sm:text-4xl font-extrabold text-[var(--color-ink)] leading-tight">${escapeHtml(product.name)}</h1>
              <div class="flex items-baseline gap-3 mt-3">
                <span class="font-mono text-2xl font-bold text-[var(--color-ink)] tabular-nums">${formatINR(activePrice)}</span>
                ${
                  product.compareAtPrice && product.compareAtPrice > product.price
                    ? `<span class="font-mono text-base text-[var(--color-ink-muted)] line-through tabular-nums">${formatINR(product.compareAtPrice + (activeOpt.priceDelta || 0))}</span>`
                    : ''
                }
              </div>
              <p class="text-xs mt-1.5 font-medium ${maxStock > 0 ? 'text-[var(--color-pistachio)]' : 'text-[var(--color-danger)]'}">
                ${maxStock > 5 ? `In stock (${maxStock} packs ready)` : maxStock > 0 ? `Only ${maxStock} left — selling fast` : 'Currently out of stock'}
              </p>
            </div>

            <p class="text-base text-[var(--color-ink-muted)] leading-relaxed">${escapeHtml(product.description)}</p>

            <div class="space-y-2.5 pt-2 border-t border-[var(--color-line)]">
              <p class="text-sm font-semibold text-[var(--color-ink)]">Choose size / option</p>
              <div class="flex flex-wrap gap-2.5">
                ${options
                  .map(
                    (opt, idx) => `
                  <button
                    type="button"
                    data-pdp-option="${idx}"
                    class="px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      idx === selectedOptionIndex
                        ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-white'
                        : 'border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-ink)]'
                    }"
                  >
                    ${escapeHtml(opt.label)}
                    ${opt.priceDelta ? `<span class="opacity-80 font-mono text-xs ml-1">+${formatINR(opt.priceDelta)}</span>` : ''}
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>

            <div class="flex items-center gap-3 pt-2">
              <div class="inline-flex items-center border border-[var(--color-line)] bg-[var(--color-surface)] rounded-xl h-12">
                <button type="button" id="pdp-qty-dec" aria-label="Decrease quantity" class="w-11 h-full inline-flex items-center justify-center hover:bg-[var(--color-surface-muted)] rounded-l-xl cursor-pointer">${Icons.minus}</button>
                <span id="pdp-qty-val" class="w-10 text-center text-sm font-mono font-semibold tabular-nums">${quantity}</span>
                <button type="button" id="pdp-qty-inc" aria-label="Increase quantity" class="w-11 h-full inline-flex items-center justify-center hover:bg-[var(--color-surface-muted)] rounded-r-xl cursor-pointer">${Icons.plus}</button>
              </div>

              <button
                type="button"
                id="pdp-add-to-cart"
                ${maxStock <= 0 ? 'disabled' : ''}
                class="flex-1 h-12 px-6 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  maxStock <= 0
                    ? 'bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)] cursor-not-allowed'
                    : 'bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)]'
                }"
              >
                ${maxStock <= 0 ? 'Sold Out' : `Add to Cart · ${formatINR(activePrice * quantity)}`}
              </button>
            </div>

            <div class="space-y-3 pt-5 border-t border-[var(--color-line)] text-sm">
              <p class="text-[var(--color-ink-muted)]">Free pan-India shipping on orders over ${formatINR(FREE_DELIVERY_THRESHOLD)}. Dispatched within 24–48 hours in insulated freshness packs.</p>
              ${
                product.ingredients
                  ? `<div><strong class="text-[var(--color-ink)]">Ingredients:</strong> <span class="text-[var(--color-ink-muted)]">${escapeHtml(product.ingredients)}</span></div>`
                  : ''
              }
              ${
                product.shelfLife
                  ? `<div><strong class="text-[var(--color-ink)]">Shelf life:</strong> <span class="text-[var(--color-ink-muted)]">${escapeHtml(product.shelfLife)}</span></div>`
                  : ''
              }
            </div>
          </div>
        </div>

        ${
          related.length
            ? `
          <section class="mt-20 pt-12 border-t border-[var(--color-line)]">
            <h2 class="font-display text-2xl sm:text-3xl font-bold text-[var(--color-ink)] mb-7">You might also crave</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              ${related.slice(0, 3).map((p) => renderProductCard(p)).join('')}
            </div>
          </section>
        `
            : ''
        }
      </div>

      <div class="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[var(--color-surface)] border-t border-[var(--color-line)] px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p class="text-xs text-[var(--color-ink-muted)] truncate max-w-[140px]">${escapeHtml(activeOpt.label)}</p>
          <p class="font-mono text-base font-bold text-[var(--color-ink)] tabular-nums">${formatINR(activePrice * quantity)}</p>
        </div>
        <button
          type="button"
          id="pdp-mobile-add"
          ${maxStock <= 0 ? 'disabled' : ''}
          class="px-5 py-2.5 rounded-xl bg-[var(--color-accent)] text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
        >
          ${maxStock <= 0 ? 'Sold Out' : 'Add to Cart'}
        </button>
      </div>
    `;
  },
};
