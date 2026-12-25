import { CATEGORIES } from '../models/constants';
import { ProductModel } from '../models/ProductModel';
import type { Product, ProductCategory } from '../models/types';
import { ShopView, type ShopFilterState, type SortOption } from '../views/pages/ShopView';
import { bindQuickAddButtons, mountShell } from './AppController';

const main = mountShell('shop');

const params = new URLSearchParams(window.location.search);
const validCats = new Set<string>(CATEGORIES.map((c) => c.id));
const initialCat = params.get('category') || 'all';

const state: ShopFilterState = {
  category: validCats.has(initialCat) ? (initialCat as ProductCategory) : 'all',
  search: params.get('q') || '',
  sort: 'featured',
};

let allProducts: Product[] = [];

function getFiltered(): Product[] {
  const q = state.search.trim().toLowerCase();
  const list = allProducts.filter((p) => {
    const matchCat = state.category === 'all' || p.category === state.category;
    const matchQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      (p.shortNote || '').toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  switch (state.sort) {
    case 'price-asc':
      return [...list].sort((a, b) => a.price - b.price);
    case 'price-desc':
      return [...list].sort((a, b) => b.price - a.price);
    case 'name-asc':
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    case 'newest':
      return [...list].sort((a, b) => Number(b.newArrival) - Number(a.newArrival));
    default:
      return [...list].sort(
        (a, b) =>
          Number(b.featured) * 2 + Number(b.bestseller) -
          (Number(a.featured) * 2 + Number(a.bestseller))
      );
  }
}

function updateTabStyles(): void {
  main.querySelectorAll<HTMLButtonElement>('[data-category-filter]').forEach((btn) => {
    const isActive = btn.dataset.categoryFilter === state.category;
    btn.className = `px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
      isActive
        ? 'bg-[var(--color-ink)] text-white'
        : 'bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
    }`;
  });
}

function updateGrid(): void {
  const filtered = getFiltered();
  const grid = document.getElementById('shop-product-grid');
  const countEl = document.getElementById('shop-result-count');
  const resetBtn = document.getElementById('shop-reset-filters');

  if (countEl) {
    countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'product' : 'products'}`;
  }
  const hasFilters = state.category !== 'all' || state.search.trim().length > 0;
  resetBtn?.classList.toggle('hidden', !hasFilters);

  if (grid) {
    grid.innerHTML = ShopView.renderGrid(filtered);
    bindQuickAddButtons(grid, allProducts);
    grid.querySelectorAll('[data-reset-shop]').forEach((el) => {
      el.addEventListener('click', resetFilters);
    });
  }
  updateTabStyles();

  const url = new URL(window.location.href);
  if (state.category === 'all') url.searchParams.delete('category');
  else url.searchParams.set('category', state.category);
  if (!state.search.trim()) url.searchParams.delete('q');
  else url.searchParams.set('q', state.search.trim());
  window.history.replaceState({}, '', url.toString());
}

function resetFilters(): void {
  state.category = 'all';
  state.search = '';
  state.sort = 'featured';
  const searchInput = document.getElementById('shop-search-input') as HTMLInputElement | null;
  const sortSelect = document.getElementById('shop-sort-select') as HTMLSelectElement | null;
  if (searchInput) searchInput.value = '';
  if (sortSelect) sortSelect.value = 'featured';
  updateGrid();
}

async function init(): Promise<void> {
  main.innerHTML = ShopView.renderLayout(state);

  main.querySelectorAll<HTMLButtonElement>('[data-category-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = (btn.dataset.categoryFilter as ProductCategory | 'all') || 'all';
      updateGrid();
    });
  });

  const searchInput = document.getElementById('shop-search-input') as HTMLInputElement | null;
  searchInput?.addEventListener('input', () => {
    state.search = searchInput.value;
    updateGrid();
  });

  const sortSelect = document.getElementById('shop-sort-select') as HTMLSelectElement | null;
  sortSelect?.addEventListener('change', () => {
    state.sort = (sortSelect.value as SortOption) || 'featured';
    updateGrid();
  });

  document.getElementById('shop-reset-filters')?.addEventListener('click', resetFilters);

  const res = await ProductModel.listPublished(100);
  allProducts = res.products;
  updateGrid();
}

void init();
