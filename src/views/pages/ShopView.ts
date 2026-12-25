import { CATEGORIES, escapeHtml } from '../../models/constants';
import type { Product, ProductCategory } from '../../models/types';
import { Icons } from '../components/Icons';
import { renderProductCard } from '../components/ProductCardView';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest' | 'name-asc';

export interface ShopFilterState {
  category: ProductCategory | 'all';
  search: string;
  sort: SortOption;
}

export const ShopView = {
  renderLayout(state: ShopFilterState): string {
    return `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12">
        <div class="space-y-2 mb-8">
          <h1 class="font-display text-3xl sm:text-4xl font-extrabold text-[var(--color-ink)]">Shop All Sweets & Snacks</h1>
          <p class="text-base text-[var(--color-ink-muted)] max-w-2xl">Browse small-batch chocolates, crunchy namkeen mixes, hand-rolled ladoos, fresh mithai, and gift boxes.</p>
        </div>

        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[var(--color-line)]">
          <div id="shop-category-tabs" class="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              data-category-filter="all"
              class="px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                state.category === 'all'
                  ? 'bg-[var(--color-ink)] text-white'
                  : 'bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }"
            >All</button>
            ${CATEGORIES.map(
              (c) => `
              <button
                type="button"
                data-category-filter="${c.id}"
                class="px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  state.category === c.id
                    ? 'bg-[var(--color-ink)] text-white'
                    : 'bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }"
              >${escapeHtml(c.label)}</button>
            `
            ).join('')}
          </div>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-ink-muted)] pointer-events-none">${Icons.search}</span>
              <input
                id="shop-search-input"
                type="search"
                value="${escapeHtml(state.search)}"
                placeholder="Search ladoo, dark chocolate..."
                class="w-full sm:w-64 pl-9 pr-3 py-2 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/70"
              />
            </div>

            <label class="sr-only" for="shop-sort-select">Sort products</label>
            <select
              id="shop-sort-select"
              class="px-3 py-2 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-ink)] cursor-pointer"
            >
              <option value="featured" ${state.sort === 'featured' ? 'selected' : ''}>Sort: Featured</option>
              <option value="price-asc" ${state.sort === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
              <option value="price-desc" ${state.sort === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
              <option value="newest" ${state.sort === 'newest' ? 'selected' : ''}>Newest First</option>
              <option value="name-asc" ${state.sort === 'name-asc' ? 'selected' : ''}>Name: A to Z</option>
            </select>
          </div>
        </div>

        <div class="flex items-center justify-between py-4 text-sm text-[var(--color-ink-muted)]">
          <p id="shop-result-count">Loading catalog…</p>
          <button id="shop-reset-filters" type="button" class="text-xs font-semibold text-[var(--color-accent)] hover:underline hidden cursor-pointer">Reset filters</button>
        </div>

        <div id="shop-product-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          ${Array.from({ length: 6 })
            .map(
              () => `
            <div class="rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] overflow-hidden animate-pulse">
              <div class="aspect-[4/3] bg-[var(--color-surface-muted)]"></div>
              <div class="p-5 space-y-3">
                <div class="h-3 w-20 bg-[var(--color-surface-muted)] rounded"></div>
                <div class="h-5 w-3/4 bg-[var(--color-surface-muted)] rounded"></div>
                <div class="h-4 w-full bg-[var(--color-surface-muted)] rounded"></div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  },

  renderGrid(filtered: Product[], emptyMessage?: string): string {
    if (!filtered.length) {
      return `
        <div class="col-span-full py-16 text-center space-y-4 rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)]">
          <h2 class="font-display text-xl font-bold text-[var(--color-ink)]">No matching snacks found</h2>
          <p class="text-sm text-[var(--color-ink-muted)] max-w-md mx-auto">${escapeHtml(
            emptyMessage || 'Try another keyword or clear your category filter to browse everything in stock.'
          )}</p>
          <button type="button" data-reset-shop class="px-5 py-2.5 rounded-lg bg-[var(--color-ink)] text-white text-sm font-semibold hover:bg-[var(--color-accent)] transition-colors cursor-pointer">
            Show all products
          </button>
        </div>
      `;
    }
    return filtered.map((p) => renderProductCard(p)).join('');
  },
};
