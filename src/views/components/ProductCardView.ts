import {
  CATEGORY_LABEL_MAP,
  escapeHtml,
  formatINR,
} from '../../models/constants';
import type { Product } from '../../models/types';

export function renderProductCard(product: Product): string {
  const image = product.images[0] || '';
  const isOut = product.stock <= 0;
  const tagText = isOut
    ? 'Out of stock'
    : product.badge
    ? product.badge
    : product.newArrival
    ? 'New'
    : product.bestseller
    ? 'Bestseller'
    : '';

  const comparePrice =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? `<span class="text-xs text-[var(--color-ink-muted)] line-through font-mono tabular-nums">${formatINR(product.compareAtPrice)}</span>`
      : '';

  return `
    <article class="group card-lift bg-[var(--color-surface)] border border-[var(--color-line)] rounded-2xl overflow-hidden flex flex-col h-full">
      <a href="/product.html?id=${encodeURIComponent(product.id)}" class="block relative aspect-[4/3] bg-[var(--color-surface-muted)] overflow-hidden">
        <div class="w-full h-full flex items-center justify-center p-6 text-center text-sm font-display font-bold text-[var(--color-ink-muted)] bg-gradient-to-br from-[#f4efe8] to-[#ebe1d5]">
          <span>${escapeHtml(product.name)}</span>
        </div>
        ${
          image
            ? `<img
                src="${escapeHtml(image)}"
                alt="${escapeHtml(product.name)}"
                referrerPolicy="no-referrer"
                loading="lazy"
                class="img-zoom absolute inset-0 w-full h-full object-cover"
                onerror="this.style.display='none'"
              />`
            : ''
        }
      </a>

      <div class="p-5 flex flex-col flex-1">
        <div class="flex items-center gap-2 text-xs text-[var(--color-ink-muted)] mb-1.5">
          <span>${escapeHtml(CATEGORY_LABEL_MAP[product.category])}</span>
          ${
            tagText
              ? `<span aria-hidden="true">·</span><span class="${isOut ? 'text-[var(--color-danger)]' : 'text-[var(--color-accent)]'} font-medium">${escapeHtml(tagText)}</span>`
              : ''
          }
        </div>

        <h3 class="font-display text-lg font-bold text-[var(--color-ink)] leading-snug">
          <a href="/product.html?id=${encodeURIComponent(product.id)}" class="hover:text-[var(--color-accent)] transition-colors">
            ${escapeHtml(product.name)}
          </a>
        </h3>

        ${
          product.shortNote
            ? `<p class="text-sm text-[var(--color-ink-muted)] mt-1.5 line-clamp-2 leading-relaxed">${escapeHtml(product.shortNote)}</p>`
            : ''
        }

        <div class="mt-auto pt-4 flex items-center justify-between gap-3">
          <div class="flex items-baseline gap-2">
            <span class="font-mono text-base font-semibold text-[var(--color-ink)] tabular-nums">${formatINR(product.price)}</span>
            ${comparePrice}
          </div>

          <button
            type="button"
            data-quick-add="${escapeHtml(product.id)}"
            ${isOut ? 'disabled' : ''}
            class="px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isOut
                ? 'bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)] cursor-not-allowed'
                : 'bg-[var(--color-ink)] text-white hover:bg-[var(--color-accent)]'
            }"
          >
            ${isOut ? 'Sold Out' : 'Add'}
          </button>
        </div>
      </div>
    </article>
  `;
}
