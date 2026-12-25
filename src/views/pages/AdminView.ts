import {
  CATEGORIES,
  CATEGORY_IMAGES,
  CATEGORY_LABEL_MAP,
  SEED_PRODUCTS,
  escapeHtml,
  formatINR,
} from '../../models/constants';
import type {
  AuthState,
  ContactMessage,
  Order,
  Product,
  ProductCategory,
  ProductStatus,
} from '../../models/types';
import { Icons } from '../components/Icons';
import { renderAuthForm, type AuthMode } from '../components/AuthFormView';

export type AdminTab = 'products' | 'orders' | 'messages';

export interface ProductFilters {
  query: string;
  category: ProductCategory | 'all';
  status: ProductStatus | 'all';
}

export interface AdminAuthUi {
  mode: AuthMode;
  error: string | null;
  notice: string | null;
  prefillEmail: string;
}

export function filterAdminProducts(products: Product[], filters: ProductFilters): Product[] {
  const needle = filters.query.trim().toLowerCase();
  return products.filter((p) => {
    const matchesQuery =
      !needle ||
      p.name.toLowerCase().includes(needle) ||
      p.slug.toLowerCase().includes(needle);
    const matchesCategory = filters.category === 'all' || p.category === filters.category;
    const matchesStatus = filters.status === 'all' || p.status === filters.status;
    return matchesQuery && matchesCategory && matchesStatus;
  });
}

export function hasActiveProductFilters(filters: ProductFilters): boolean {
  return Boolean(filters.query.trim()) || filters.category !== 'all' || filters.status !== 'all';
}

export const AdminView = {
  renderSignInGate(authState: AuthState, ui: AdminAuthUi): string {
    if (authState.uid && !authState.emailVerified) {
      return `
        <div class="max-w-lg mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div class="rounded-3xl bg-[var(--color-surface)] border border-[var(--color-line)] p-8 sm:p-10 text-center space-y-5">
            <div class="w-12 h-12 rounded-2xl bg-[var(--color-surface-muted)] text-[var(--color-accent)] mx-auto flex items-center justify-center">
              ${Icons.lock}
            </div>
            <h1 class="font-display text-3xl font-extrabold text-[var(--color-ink)]">Verify your email</h1>
            <p class="text-sm text-[var(--color-ink-muted)] leading-relaxed">
              We sent a verification link to <strong class="text-[var(--color-ink)]">${escapeHtml(authState.email || '')}</strong>. Click the link in your inbox, then refresh below to continue.
            </p>
            <div class="flex flex-col sm:flex-row justify-center gap-3 pt-1">
              <button type="button" id="admin-refresh-verify-btn" class="px-5 py-2.5 rounded-xl bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[var(--color-accent-hover)] transition-colors cursor-pointer">
                I've verified my email
              </button>
              <button type="button" id="admin-resend-verify-btn" class="px-5 py-2.5 rounded-xl border border-[var(--color-line)] text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-ink)] transition-colors cursor-pointer">
                Resend link
              </button>
            </div>
            <button type="button" id="admin-signout-btn" class="text-xs font-semibold text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] underline cursor-pointer">
              Sign out
            </button>
          </div>
        </div>
      `;
    }

    if (authState.uid && !authState.isAdmin) {
      return `
        <div class="max-w-lg mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div class="rounded-3xl bg-[var(--color-surface)] border border-[var(--color-line)] p-8 sm:p-10 space-y-5">
            <div class="text-center space-y-2">
              <div class="w-12 h-12 rounded-2xl bg-[var(--color-surface-muted)] text-[var(--color-ink)] mx-auto flex items-center justify-center">
                ${Icons.lock}
              </div>
              <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-[var(--color-ink)]">Admin access required</h1>
              <p class="text-sm text-[var(--color-ink-muted)] leading-relaxed">
                Signed in as <strong class="text-[var(--color-ink)]">${escapeHtml(authState.email || '')}</strong>, which is not yet listed as a store admin.
              </p>
            </div>

            <div class="rounded-xl bg-[var(--color-surface-muted)] p-4 space-y-2 text-xs text-[var(--color-ink)]">
              <p class="font-semibold">To grant admin access to this domain email:</p>
              <ol class="list-decimal list-inside space-y-1 text-[var(--color-ink-muted)]">
                <li>Copy your Firebase User UID below.</li>
                <li>In Firestore, create document <code class="font-mono text-[var(--color-ink)]">admins/&lt;UID&gt;</code> with fields <code class="font-mono text-[var(--color-ink)]">email</code>, <code class="font-mono text-[var(--color-ink)]">role: "admin"</code>, and <code class="font-mono text-[var(--color-ink)]">createdAt</code>.</li>
              </ol>
              <div class="flex items-center gap-2 pt-2">
                <code class="flex-1 min-w-0 truncate rounded-lg bg-white border border-[var(--color-line)] px-3 py-2 font-mono text-xs">${escapeHtml(authState.uid)}</code>
                <button type="button" id="admin-copy-uid-btn" data-uid="${escapeHtml(authState.uid)}" class="px-3 py-2 rounded-lg bg-[var(--color-ink)] text-white text-xs font-semibold whitespace-nowrap cursor-pointer">Copy UID</button>
              </div>
            </div>

            <div class="flex justify-center gap-3">
              <button type="button" id="admin-recheck-btn" class="px-5 py-2.5 rounded-xl bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[var(--color-accent-hover)] transition-colors cursor-pointer">
                Check Access Again
              </button>
              <button type="button" id="admin-signout-btn" class="px-5 py-2.5 rounded-xl border border-[var(--color-line)] text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-ink)] cursor-pointer">
                Sign out
              </button>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div class="rounded-3xl bg-[var(--color-surface)] border border-[var(--color-line)] p-7 sm:p-9 space-y-6">
          <div class="text-center space-y-3">
            <div class="w-12 h-12 rounded-2xl bg-[var(--color-surface-muted)] text-[var(--color-ink)] mx-auto flex items-center justify-center">
              ${Icons.lock}
            </div>
            <p class="text-sm text-[var(--color-ink-muted)] leading-relaxed">
              Sign in with your SugarCult email to manage products, drafts, inventory, and orders.
            </p>
          </div>

          ${renderAuthForm({
            prefix: 'admin',
            mode: 'signin',
            emailPlaceholder: 'admin@sugarcult.in',
            allowSignup: false,
            showGoogle: false,
            error: ui.error,
            notice: ui.notice,
            prefillEmail: ui.prefillEmail,
          })}
        </div>
      </div>
    `;
  },

  renderDashboard(
    authState: AuthState,
    activeTab: AdminTab,
    products: Product[],
    orders: Order[],
    messages: ContactMessage[],
    editingProduct: Product | null,
    showEditor: boolean,
    productFilters: ProductFilters
  ): string {
    const publishedCount = products.filter((p) => p.status === 'published').length;
    const draftCount = products.filter((p) => p.status === 'draft').length;
    const totalRevenue = orders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + o.total, 0);

    return `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 space-y-8">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--color-line)]">
          <div>
            <p class="text-xs font-medium text-[var(--color-ink-muted)]">Staff console · ${escapeHtml(authState.email || '')}</p>
            <h1 class="font-display text-3xl sm:text-4xl font-extrabold text-[var(--color-ink)] mt-1">Store Management</h1>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            ${(() => {
              if (products.length === 0) {
                return `<button type="button" id="admin-seed-btn" class="px-4 py-2.5 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-ink)] cursor-pointer whitespace-nowrap">Seed ${SEED_PRODUCTS.length} Starter Products</button>`;
              }
              const existingIds = new Set(products.map((p) => p.id));
              const missingCount = SEED_PRODUCTS.filter((p) => !existingIds.has(p.id)).length;
              if (missingCount > 0) {
                return `<button type="button" id="admin-seed-btn" class="px-4 py-2.5 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-ink)] cursor-pointer whitespace-nowrap">Sync New Items (${missingCount})</button>`;
              }
              return '';
            })()}
            <button type="button" id="admin-new-product-btn" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[var(--color-accent-hover)] transition-colors cursor-pointer whitespace-nowrap">
              ${Icons.plus} Add Product
            </button>
            <button type="button" id="admin-signout-btn" class="px-4 py-2.5 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] text-sm font-semibold text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer whitespace-nowrap">
              Sign out
            </button>
          </div>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-5">
            <p class="text-xs text-[var(--color-ink-muted)]">Published products</p>
            <p class="font-display text-2xl sm:text-3xl font-bold tabular-nums mt-1">${publishedCount}</p>
          </div>
          <div class="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-5">
            <p class="text-xs text-[var(--color-ink-muted)]">Drafts</p>
            <p class="font-display text-2xl sm:text-3xl font-bold tabular-nums mt-1">${draftCount}</p>
          </div>
          <div class="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-5">
            <p class="text-xs text-[var(--color-ink-muted)]">Total orders</p>
            <p class="font-display text-2xl sm:text-3xl font-bold tabular-nums mt-1">${orders.length}</p>
          </div>
          <div class="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-5">
            <p class="text-xs text-[var(--color-ink-muted)]">Paid revenue</p>
            <p class="font-mono text-2xl font-bold tabular-nums mt-1">${formatINR(totalRevenue)}</p>
          </div>
        </div>

        <div role="tablist" class="inline-flex items-center p-1 bg-[var(--color-surface-muted)] rounded-xl">
          ${(
            [
              ['products', `Products (${products.length})`],
              ['orders', `Orders (${orders.length})`],
              ['messages', `Messages (${messages.length})`],
            ] as [AdminTab, string][]
          )
            .map(
              ([key, label]) => `
            <button
              type="button"
              role="tab"
              aria-selected="${activeTab === key}"
              data-admin-tab="${key}"
              class="px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === key
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }"
            >${label}</button>
          `
            )
            .join('')}
        </div>

        ${
          activeTab === 'products'
            ? this.renderProductsSection(products, productFilters)
            : activeTab === 'orders'
            ? this.renderOrdersTable(orders)
            : this.renderMessagesList(messages)
        }
      </div>

      ${showEditor ? this.renderProductEditorModal(editingProduct) : ''}
    `;
  },

  renderProductsSection(products: Product[], filters: ProductFilters): string {
    if (!products.length) {
      return `
        <div class="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-12 text-center space-y-4">
          <h2 class="font-display text-xl font-bold text-[var(--color-ink)]">No products saved in database yet</h2>
          <p class="text-sm text-[var(--color-ink-muted)] max-w-md mx-auto">Click <strong>Seed ${SEED_PRODUCTS.length} Starter Products</strong> above to populate realistic chocolates, namkeen, ladoo, sweets, and gift boxes — or add your first product manually.</p>
        </div>
      `;
    }

    const filtered = filterAdminProducts(products, filters);
    const active = hasActiveProductFilters(filters);

    return `
      <div class="space-y-4">
        <div class="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-4 flex flex-col lg:flex-row lg:items-center gap-3">
          <div class="relative flex-1 min-w-0">
            <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-ink-muted)]">
              ${Icons.search}
            </span>
            <input
              type="search"
              id="admin-filter-search"
              value="${escapeHtml(filters.query)}"
              placeholder="Search by product name..."
              aria-label="Filter products by name"
              class="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:outline-none focus:border-[var(--color-ink)] transition-colors"
            />
          </div>

          <div class="flex flex-wrap sm:flex-nowrap items-center gap-3">
            <select
              id="admin-filter-category"
              aria-label="Filter products by category"
              class="flex-1 sm:flex-none min-w-[155px] px-3.5 py-2.5 text-sm rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-ink)] cursor-pointer"
            >
              <option value="all" ${filters.category === 'all' ? 'selected' : ''}>All Categories</option>
              ${CATEGORIES.map(
                (c) =>
                  `<option value="${c.id}" ${filters.category === c.id ? 'selected' : ''}>${escapeHtml(c.label)}</option>`
              ).join('')}
            </select>

            <select
              id="admin-filter-status"
              aria-label="Filter products by status"
              class="flex-1 sm:flex-none min-w-[145px] px-3.5 py-2.5 text-sm rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-ink)] cursor-pointer"
            >
              <option value="all" ${filters.status === 'all' ? 'selected' : ''}>All Statuses</option>
              <option value="published" ${filters.status === 'published' ? 'selected' : ''}>Published</option>
              <option value="draft" ${filters.status === 'draft' ? 'selected' : ''}>Draft</option>
              <option value="unpublished" ${filters.status === 'unpublished' ? 'selected' : ''}>Unpublished</option>
            </select>

            <button
              type="button"
              id="admin-filter-reset"
              ${active ? '' : 'disabled'}
              class="px-4 py-2.5 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] text-sm font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'text-[var(--color-ink)] hover:border-[var(--color-ink)] cursor-pointer'
                  : 'text-[var(--color-ink-muted)] opacity-50 cursor-not-allowed'
              }"
            >
              Reset
            </button>
          </div>
        </div>

        <p id="admin-filter-count" class="text-xs font-medium text-[var(--color-ink-muted)] px-1">
          Showing ${filtered.length} of ${products.length} product${products.length === 1 ? '' : 's'}
        </p>

        <div id="admin-products-table-wrap">
          ${this.renderProductsTable(filtered, active)}
        </div>
      </div>
    `;
  },

  renderProductsTable(products: Product[], hasActiveFilters = false): string {
    if (!products.length) {
      return `
        <div class="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-12 text-center space-y-3">
          <h2 class="font-display text-lg font-bold text-[var(--color-ink)]">No matching products</h2>
          <p class="text-sm text-[var(--color-ink-muted)] max-w-md mx-auto">
            ${
              hasActiveFilters
                ? 'Try changing your search text, category, or status filter to see more products.'
                : 'No products are currently available.'
            }
          </p>
          ${
            hasActiveFilters
              ? `<button type="button" data-filter-reset-inline class="mt-1 px-4 py-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-canvas)] text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-ink)] cursor-pointer">Reset filters</button>`
              : ''
          }
        </div>
      `;
    }

    return `
      <div class="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] overflow-x-auto">
        <table class="w-full text-left text-sm min-w-[760px]">
          <thead class="border-b border-[var(--color-line)] text-xs text-[var(--color-ink-muted)] bg-[var(--color-canvas)]">
            <tr>
              <th class="py-3.5 px-4 font-medium">Product</th>
              <th class="py-3.5 px-4 font-medium">Category</th>
              <th class="py-3.5 px-4 font-medium text-right">Price</th>
              <th class="py-3.5 px-4 font-medium text-right">Stock</th>
              <th class="py-3.5 px-4 font-medium">Status</th>
              <th class="py-3.5 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--color-line)]">
            ${products
              .map(
                (p) => `
              <tr class="hover:bg-[var(--color-canvas)]/70">
                <td class="py-3.5 px-4">
                  <div class="flex items-center gap-3">
                    <img src="${escapeHtml(p.images[0] || '')}" alt="${escapeHtml(p.name)}" referrerpolicy="no-referrer" class="w-11 h-11 rounded-lg object-cover bg-[var(--color-surface-muted)] shrink-0" onerror="this.style.display='none'">
                    <div class="min-w-0">
                      <p class="font-semibold text-[var(--color-ink)] truncate max-w-[220px]">${escapeHtml(p.name)}</p>
                      <p class="text-xs text-[var(--color-ink-muted)] font-mono truncate max-w-[220px]">${escapeHtml(p.slug)}</p>
                    </div>
                  </div>
                </td>
                <td class="py-3.5 px-4 text-[var(--color-ink-muted)]">${escapeHtml(CATEGORY_LABEL_MAP[p.category])}</td>
                <td class="py-3.5 px-4 text-right font-mono tabular-nums font-medium">${formatINR(p.price)}</td>
                <td class="py-3.5 px-4 text-right font-mono tabular-nums ${p.stock <= 5 ? 'text-[var(--color-danger)] font-semibold' : ''}">${p.stock}</td>
                <td class="py-3.5 px-4">
                  <select data-prod-status="${escapeHtml(p.id)}" aria-label="Status for ${escapeHtml(p.name)}" class="px-2.5 py-1.5 rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] text-xs font-semibold cursor-pointer">
                    <option value="published" ${p.status === 'published' ? 'selected' : ''}>Published</option>
                    <option value="draft" ${p.status === 'draft' ? 'selected' : ''}>Draft</option>
                    <option value="unpublished" ${p.status === 'unpublished' ? 'selected' : ''}>Unpublished</option>
                  </select>
                </td>
                <td class="py-3.5 px-4 text-right">
                  <div class="inline-flex items-center gap-2">
                    <button type="button" data-prod-edit="${escapeHtml(p.id)}" class="px-3 py-1.5 rounded-lg border border-[var(--color-line)] text-xs font-semibold hover:border-[var(--color-ink)] inline-flex items-center gap-1 cursor-pointer">${Icons.edit} Edit</button>
                    <button type="button" data-prod-delete="${escapeHtml(p.id)}" class="px-2.5 py-1.5 rounded-lg text-[var(--color-danger)] hover:bg-[#fef3f2] text-xs font-semibold cursor-pointer" aria-label="Delete ${escapeHtml(p.name)}">${Icons.trash}</button>
                  </div>
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  renderOrdersTable(orders: Order[]): string {
    if (!orders.length) {
      return `
        <div class="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-12 text-center space-y-2">
          <h2 class="font-display text-xl font-bold text-[var(--color-ink)]">No customer orders yet</h2>
          <p class="text-sm text-[var(--color-ink-muted)]">Orders placed through checkout will appear here for fulfillment and payment tracking.</p>
        </div>
      `;
    }

    return `
      <div class="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] overflow-x-auto">
        <table class="w-full text-left text-sm min-w-[880px]">
          <thead class="border-b border-[var(--color-line)] text-xs text-[var(--color-ink-muted)] bg-[var(--color-canvas)]">
            <tr>
              <th class="py-3.5 px-4 font-medium">Order</th>
              <th class="py-3.5 px-4 font-medium">Customer</th>
              <th class="py-3.5 px-4 font-medium">Items</th>
              <th class="py-3.5 px-4 font-medium text-right">Total</th>
              <th class="py-3.5 px-4 font-medium">Payment Status</th>
              <th class="py-3.5 px-4 font-medium">Order Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--color-line)]">
            ${orders
              .map(
                (o) => `
              <tr class="hover:bg-[var(--color-canvas)]/70">
                <td class="py-3.5 px-4">
                  <p class="font-mono font-semibold text-[var(--color-ink)]">${escapeHtml(o.orderNumber)}</p>
                  <p class="text-xs font-mono text-[var(--color-ink-muted)]">${escapeHtml(o.paymentRef)}</p>
                </td>
                <td class="py-3.5 px-4">
                  <p class="font-medium text-[var(--color-ink)]">${escapeHtml(o.customerName)}</p>
                  <p class="text-xs text-[var(--color-ink-muted)]">${escapeHtml(o.city)}, ${escapeHtml(o.postalCode)}</p>
                </td>
                <td class="py-3.5 px-4 text-xs text-[var(--color-ink-muted)] max-w-[220px] truncate">
                  ${o.items.map((i) => `${escapeHtml(i.name)} ×${i.quantity}`).join(', ')}
                </td>
                <td class="py-3.5 px-4 text-right font-mono font-semibold tabular-nums">${formatINR(o.total)}</td>
                <td class="py-3.5 px-4">
                  <select data-order-pay="${escapeHtml(o.id)}" class="px-2.5 py-1.5 rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] text-xs font-semibold cursor-pointer">
                    ${['pending', 'paid', 'failed', 'refunded']
                      .map((s) => `<option value="${s}" ${o.paymentStatus === s ? 'selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`)
                      .join('')}
                  </select>
                </td>
                <td class="py-3.5 px-4">
                  <select data-order-status="${escapeHtml(o.id)}" class="px-2.5 py-1.5 rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] text-xs font-semibold cursor-pointer">
                    ${['confirmed', 'packing', 'shipped', 'delivered', 'cancelled']
                      .map((s) => `<option value="${s}" ${o.orderStatus === s ? 'selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`)
                      .join('')}
                  </select>
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  renderMessagesList(messages: ContactMessage[]): string {
    if (!messages.length) {
      return `
        <div class="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] p-12 text-center space-y-2">
          <h2 class="font-display text-xl font-bold text-[var(--color-ink)]">Inbox is clear</h2>
          <p class="text-sm text-[var(--color-ink-muted)]">Customer questions from the Contact page will show up here.</p>
        </div>
      `;
    }
    return `
      <div class="divide-y divide-[var(--color-line)] rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)]">
        ${messages
          .map(
            (m) => `
          <div class="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div class="space-y-1.5 max-w-3xl">
              <div class="flex flex-wrap items-center gap-2 text-xs text-[var(--color-ink-muted)]">
                <strong class="text-[var(--color-ink)] text-sm">${escapeHtml(m.name)}</strong>
                <span>·</span>
                <span>${escapeHtml(m.email)}</span>
                <span>·</span>
                <span class="text-[var(--color-accent)] font-medium">${escapeHtml(m.topic)}</span>
              </div>
              <p class="text-sm text-[var(--color-ink)] leading-relaxed">${escapeHtml(m.message)}</p>
            </div>
            <button type="button" data-msg-delete="${escapeHtml(m.id)}" class="text-xs font-semibold text-[var(--color-danger)] hover:underline cursor-pointer shrink-0">Delete</button>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  },

  renderProductEditorModal(product: Product | null): string {
    const isEdit = Boolean(product);
    const optionsText = product?.options?.length
      ? product.options.map((o) => `${o.label}|${o.priceDelta}|${o.stock}`).join('\n')
      : 'Standard Pack|0|20';
    const imagesText = product?.images?.length
      ? product.images.join('\n')
      : CATEGORY_IMAGES.chocolate;

    return `
      <div id="admin-editor-overlay" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
        <div class="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] shadow-2xl">
          <div class="sticky top-0 bg-[var(--color-surface)] px-6 py-4 border-b border-[var(--color-line)] flex items-center justify-between z-10">
            <h2 class="font-display text-xl font-bold text-[var(--color-ink)]">${isEdit ? 'Edit Product' : 'Add New Product'}</h2>
            <button type="button" id="admin-close-editor" aria-label="Close editor" class="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--color-surface-muted)] cursor-pointer">${Icons.close}</button>
          </div>

          <form id="admin-product-form" class="p-6 space-y-4">
            <input type="hidden" name="id" value="${escapeHtml(product?.id || '')}" />

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Product Name</label>
                <input name="name" required minlength="2" maxlength="120" value="${escapeHtml(product?.name || '')}" class="w-full px-3 py-2 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" />
              </div>
              <div>
                <label class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Category</label>
                <select name="category" class="w-full px-3 py-2 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]">
                  ${CATEGORIES.map(
                    (c) => `<option value="${c.id}" ${product?.category === c.id ? 'selected' : ''}>${escapeHtml(c.label)}</option>`
                  ).join('')}
                </select>
              </div>
              <div>
                <label class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Price (INR)</label>
                <input name="price" type="number" min="0" step="1" required value="${product?.price ?? 299}" class="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" />
              </div>
              <div>
                <label class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Compare-at Price (optional)</label>
                <input name="compareAtPrice" type="number" min="0" step="1" value="${product?.compareAtPrice ?? ''}" class="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" />
              </div>
              <div>
                <label class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Stock Quantity</label>
                <input name="stock" type="number" min="0" step="1" required value="${product?.stock ?? 20}" class="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" />
              </div>
              <div>
                <label class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Publish Status</label>
                <select name="status" class="w-full px-3 py-2 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]">
                  <option value="draft" ${product?.status === 'draft' ? 'selected' : ''}>Draft (hidden)</option>
                  <option value="published" ${!product || product.status === 'published' ? 'selected' : ''}>Published (live)</option>
                  <option value="unpublished" ${product?.status === 'unpublished' ? 'selected' : ''}>Unpublished</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Short tagline (shown on card)</label>
              <input name="shortNote" maxlength="140" value="${escapeHtml(product?.shortNote || '')}" class="w-full px-3 py-2 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" placeholder="Crunchy roasted cashews & fiery chili dust" />
            </div>

            <div>
              <label class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Full Description</label>
              <textarea name="description" rows="3" required minlength="10" maxlength="1200" class="w-full px-3 py-2 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]">${escapeHtml(product?.description || '')}</textarea>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Image URLs (one per line)</label>
                <textarea name="images" rows="3" required class="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]">${escapeHtml(imagesText)}</textarea>
                <div class="flex flex-wrap gap-1.5 mt-1.5">
                  ${Object.entries(CATEGORY_IMAGES)
                    .map(
                      ([k, url]) => `<button type="button" data-insert-img="${escapeHtml(url)}" class="text-[11px] underline text-[var(--color-accent)] cursor-pointer">+ ${k}</button>`
                    )
                    .join('')}
                </div>
              </div>
              <div>
                <label class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Options (Label|PriceDelta|Stock per line)</label>
                <textarea name="options" rows="3" class="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]">${escapeHtml(optionsText)}</textarea>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Badge text (optional)</label>
                <input name="badge" maxlength="40" value="${escapeHtml(product?.badge || '')}" placeholder="Bestseller" class="w-full px-3 py-2 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" />
              </div>
              <div>
                <label class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Shelf life</label>
                <input name="shelfLife" maxlength="80" value="${escapeHtml(product?.shelfLife || '')}" placeholder="30 days airtight" class="w-full px-3 py-2 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" />
              </div>
              <div>
                <label class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Weight label</label>
                <input name="weightLabel" maxlength="60" value="${escapeHtml(product?.weightLabel || '')}" placeholder="250g" class="w-full px-3 py-2 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Ingredients</label>
              <input name="ingredients" maxlength="400" value="${escapeHtml(product?.ingredients || '')}" class="w-full px-3 py-2 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" />
            </div>

            <div class="flex flex-wrap gap-5 pt-1 text-sm">
              <label class="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" name="featured" ${product?.featured ? 'checked' : ''} class="accent-[var(--color-accent)]" /> Featured</label>
              <label class="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" name="bestseller" ${product?.bestseller ? 'checked' : ''} class="accent-[var(--color-accent)]" /> Bestseller</label>
              <label class="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" name="newArrival" ${product?.newArrival ? 'checked' : ''} class="accent-[var(--color-accent)]" /> New Arrival</label>
            </div>

            <div id="admin-editor-error" class="hidden rounded-xl bg-[#fef3f2] border border-[#fecdca] text-[var(--color-danger)] px-4 py-2.5 text-sm"></div>

            <div class="flex justify-end gap-3 pt-4 border-t border-[var(--color-line)]">
              <button type="button" id="admin-cancel-editor" class="px-5 py-2.5 rounded-xl border border-[var(--color-line)] text-sm font-semibold text-[var(--color-ink)] cursor-pointer">Cancel</button>
              <button type="submit" class="px-6 py-2.5 rounded-xl bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[var(--color-accent-hover)] cursor-pointer">${isEdit ? 'Save Changes' : 'Create Product'}</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },
};
