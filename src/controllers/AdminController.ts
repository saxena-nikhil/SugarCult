import { AuthModel } from '../models/AuthModel';
import { MessageModel } from '../models/MessageModel';
import { OrderModel } from '../models/OrderModel';
import { ProductModel } from '../models/ProductModel';
import { SEED_PRODUCTS, slugify } from '../models/constants';
import type {
  ContactMessage,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductCategory,
  ProductOption,
  ProductStatus,
} from '../models/types';
import {
  AdminView,
  filterAdminProducts,
  hasActiveProductFilters,
  type AdminTab,
  type ProductFilters,
} from '../views/pages/AdminView';
import { mountShell, showToast } from './AppController';
import { bindAuthFormHandlers, createAuthFormState } from './AuthFormHelper';

const main = mountShell('admin');

let activeTab: AdminTab = 'products';
let products: Product[] = [];
let orders: Order[] = [];
let messages: ContactMessage[] = [];
let editingProduct: Product | null = null;
let showEditor = false;
let loadedForUid: string | null = null;
const productFilters: ProductFilters = {
  query: '',
  category: 'all',
  status: 'all',
};
const authUi = createAuthFormState();

function bindProductRowHandlers(): void {
  main.querySelectorAll<HTMLSelectElement>('[data-prod-status]').forEach((sel) => {
    sel.addEventListener('change', async () => {
      const id = sel.dataset.prodStatus || '';
      const next = sel.value as ProductStatus;
      try {
        await ProductModel.updateStatus(id, next);
        const prod = products.find((p) => p.id === id);
        if (prod) prod.status = next;
        showToast(`Status updated to ${next}`, 'success');
        render();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to update status', 'error');
      }
    });
  });

  main.querySelectorAll<HTMLButtonElement>('[data-prod-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      editingProduct = products.find((p) => p.id === btn.dataset.prodEdit) || null;
      showEditor = true;
      render();
    });
  });

  main.querySelectorAll<HTMLButtonElement>('[data-prod-delete]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.prodDelete || '';
      const prod = products.find((p) => p.id === id);
      if (!prod) return;
      try {
        await ProductModel.remove(id);
        products = products.filter((p) => p.id !== id);
        showToast(`Deleted ${prod.name}`, 'success');
        render();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
      }
    });
  });

  main.querySelectorAll<HTMLButtonElement>('[data-filter-reset-inline]').forEach((btn) => {
    btn.addEventListener('click', resetProductFilters);
  });
}

function updateProductsTable(): void {
  const filtered = filterAdminProducts(products, productFilters);
  const active = hasActiveProductFilters(productFilters);

  const countEl = document.getElementById('admin-filter-count');
  if (countEl) {
    countEl.textContent = `Showing ${filtered.length} of ${products.length} product${products.length === 1 ? '' : 's'}`;
  }

  const resetBtn = document.getElementById('admin-filter-reset') as HTMLButtonElement | null;
  if (resetBtn) {
    resetBtn.disabled = !active;
    resetBtn.classList.toggle('text-[var(--color-ink)]', active);
    resetBtn.classList.toggle('hover:border-[var(--color-ink)]', active);
    resetBtn.classList.toggle('cursor-pointer', active);
    resetBtn.classList.toggle('text-[var(--color-ink-muted)]', !active);
    resetBtn.classList.toggle('opacity-50', !active);
    resetBtn.classList.toggle('cursor-not-allowed', !active);
  }

  const wrap = document.getElementById('admin-products-table-wrap');
  if (wrap) {
    wrap.innerHTML = AdminView.renderProductsTable(filtered, active);
    bindProductRowHandlers();
  }
}

function resetProductFilters(): void {
  productFilters.query = '';
  productFilters.category = 'all';
  productFilters.status = 'all';

  const searchInput = document.getElementById('admin-filter-search') as HTMLInputElement | null;
  const catSelect = document.getElementById('admin-filter-category') as HTMLSelectElement | null;
  const statusSelect = document.getElementById('admin-filter-status') as HTMLSelectElement | null;
  if (searchInput) searchInput.value = '';
  if (catSelect) catSelect.value = 'all';
  if (statusSelect) statusSelect.value = 'all';

  updateProductsTable();
}

async function fetchData(): Promise<void> {
  const [p, o, m] = await Promise.all([
    ProductModel.listAllAdmin(100),
    OrderModel.listAllAdmin(100),
    MessageModel.listAllAdmin(),
  ]);
  products = p;
  orders = o;
  messages = m;
}

function parseOptions(raw: string): ProductOption[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 10)
    .map((line) => {
      const [label, delta, stock] = line.split('|').map((s) => s.trim());
      return {
        label: label || 'Standard',
        priceDelta: Number(delta) || 0,
        stock: Math.max(0, Math.floor(Number(stock) || 10)),
      };
    });
}

function render(): void {
  const authState = AuthModel.getState();
  if (!authState.ready) {
    main.innerHTML = `<div class="max-w-xl mx-auto py-24 text-center text-sm text-[var(--color-ink-muted)]">Checking staff session…</div>`;
    return;
  }

  if (!authState.uid || !authState.isAdmin) {
    main.innerHTML = AdminView.renderSignInGate(authState, authUi);
    bindAuthFormHandlers(main, 'admin', authUi, render, (msg) => showToast(msg, 'success'));

    document.getElementById('admin-signout-btn')?.addEventListener('click', async () => {
      loadedForUid = null;
      authUi.error = null;
      authUi.notice = null;
      await AuthModel.logout();
    });

    document.getElementById('admin-resend-verify-btn')?.addEventListener('click', async () => {
      try {
        await AuthModel.sendVerificationEmail();
        showToast('Verification link sent to your inbox', 'success');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not send email', 'error');
      }
    });

    const handleRefresh = async () => {
      try {
        const updated = await AuthModel.refreshUser();
        if (updated.isAdmin) {
          showToast('Welcome back — admin access verified', 'success');
        } else if (!updated.emailVerified) {
          showToast('Still unverified — check your inbox link first', 'error');
        } else {
          showToast('Email verified. Add your UID to Firestore admins to continue.', 'neutral');
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Refresh failed', 'error');
      }
    };
    document.getElementById('admin-refresh-verify-btn')?.addEventListener('click', handleRefresh);
    document.getElementById('admin-recheck-btn')?.addEventListener('click', handleRefresh);

    document.getElementById('admin-copy-uid-btn')?.addEventListener('click', async (e) => {
      const uid = (e.currentTarget as HTMLButtonElement).dataset.uid || '';
      try {
        await navigator.clipboard.writeText(uid);
        showToast('UID copied to clipboard', 'success');
      } catch {
        showToast('Select and copy the UID manually', 'neutral');
      }
    });
    return;
  }

  main.innerHTML = AdminView.renderDashboard(
    authState,
    activeTab,
    products,
    orders,
    messages,
    editingProduct,
    showEditor,
    productFilters
  );

  document.getElementById('admin-signout-btn')?.addEventListener('click', async () => {
    loadedForUid = null;
    await AuthModel.logout();
  });

  document.getElementById('admin-seed-btn')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    const originalLabel = btn.textContent || `Seed ${SEED_PRODUCTS.length} Starter Products`;
    btn.disabled = true;
    btn.textContent = products.length === 0 ? 'Seeding…' : 'Syncing…';
    try {
      const count =
        products.length === 0
          ? await ProductModel.seedStarterCatalog()
          : await ProductModel.seedMissingStarterProducts(new Set(products.map((p) => p.id)));
      await fetchData();
      showToast(
        count > 0
          ? `Added ${count} new product${count === 1 ? '' : 's'} to catalog`
          : 'Catalog is already up to date',
        'success'
      );
      render();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Seed failed', 'error');
      btn.disabled = false;
      btn.textContent = originalLabel;
    }
  });

  document.getElementById('admin-new-product-btn')?.addEventListener('click', () => {
    editingProduct = null;
    showEditor = true;
    render();
  });

  main.querySelectorAll<HTMLButtonElement>('[data-admin-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = (btn.dataset.adminTab as AdminTab) || 'products';
      render();
    });
  });

  // Product filter controls (update only the table body so search input keeps focus)
  document.getElementById('admin-filter-search')?.addEventListener('input', (e) => {
    productFilters.query = (e.currentTarget as HTMLInputElement).value;
    updateProductsTable();
  });

  document.getElementById('admin-filter-category')?.addEventListener('change', (e) => {
    productFilters.category = (e.currentTarget as HTMLSelectElement).value as ProductCategory | 'all';
    updateProductsTable();
  });

  document.getElementById('admin-filter-status')?.addEventListener('change', (e) => {
    productFilters.status = (e.currentTarget as HTMLSelectElement).value as ProductStatus | 'all';
    updateProductsTable();
  });

  document.getElementById('admin-filter-reset')?.addEventListener('click', resetProductFilters);

  bindProductRowHandlers();

  // Order status & payment status updates
  main.querySelectorAll<HTMLSelectElement>('[data-order-pay]').forEach((sel) => {
    sel.addEventListener('change', async () => {
      const id = sel.dataset.orderPay || '';
      const order = orders.find((o) => o.id === id);
      if (!order) return;
      const nextPay = sel.value as PaymentStatus;
      try {
        await OrderModel.updateStatus(id, order.orderStatus, nextPay);
        order.paymentStatus = nextPay;
        showToast(`Payment marked ${nextPay}`, 'success');
        render();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Update failed', 'error');
      }
    });
  });

  main.querySelectorAll<HTMLSelectElement>('[data-order-status]').forEach((sel) => {
    sel.addEventListener('change', async () => {
      const id = sel.dataset.orderStatus || '';
      const order = orders.find((o) => o.id === id);
      if (!order) return;
      const nextStatus = sel.value as OrderStatus;
      try {
        await OrderModel.updateStatus(id, nextStatus, order.paymentStatus);
        order.orderStatus = nextStatus;
        showToast(`Order moved to ${nextStatus}`, 'success');
        render();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Update failed', 'error');
      }
    });
  });

  main.querySelectorAll<HTMLButtonElement>('[data-msg-delete]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.msgDelete || '';
      try {
        await MessageModel.remove(id);
        messages = messages.filter((m) => m.id !== id);
        showToast('Message removed');
        render();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
      }
    });
  });

  // Product editor modal handlers
  const closeModal = () => {
    showEditor = false;
    editingProduct = null;
    render();
  };
  document.getElementById('admin-close-editor')?.addEventListener('click', closeModal);
  document.getElementById('admin-cancel-editor')?.addEventListener('click', closeModal);

  main.querySelectorAll<HTMLButtonElement>('[data-insert-img]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const textarea = main.querySelector<HTMLTextAreaElement>('textarea[name="images"]');
      if (!textarea) return;
      const url = btn.dataset.insertImg || '';
      const current = textarea.value.trim();
      if (!current.includes(url)) {
        textarea.value = current ? `${current}\n${url}` : url;
      }
    });
  });

  const form = document.getElementById('admin-product-form') as HTMLFormElement | null;
  const errEl = document.getElementById('admin-editor-error');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (errEl) errEl.classList.add('hidden');
    const fd = new FormData(form);
    const id = String(fd.get('id') || '').trim();
    const name = String(fd.get('name') || '');
    const compareRaw = String(fd.get('compareAtPrice') || '').trim();
    const payload = {
      name,
      slug: editingProduct?.slug || slugify(name),
      category: String(fd.get('category') || 'chocolate') as ProductCategory,
      price: Number(fd.get('price') || 0),
      compareAtPrice: compareRaw ? Number(compareRaw) : undefined,
      stock: Number(fd.get('stock') || 0),
      status: String(fd.get('status') || 'draft') as ProductStatus,
      shortNote: String(fd.get('shortNote') || ''),
      description: String(fd.get('description') || ''),
      images: String(fd.get('images') || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      options: parseOptions(String(fd.get('options') || '')),
      badge: String(fd.get('badge') || ''),
      shelfLife: String(fd.get('shelfLife') || ''),
      weightLabel: String(fd.get('weightLabel') || ''),
      ingredients: String(fd.get('ingredients') || ''),
      featured: fd.get('featured') === 'on',
      bestseller: fd.get('bestseller') === 'on',
      newArrival: fd.get('newArrival') === 'on',
    };

    try {
      if (id) {
        await ProductModel.update(id, payload);
        showToast('Product updated', 'success');
      } else {
        await ProductModel.create(payload);
        showToast('Product created', 'success');
      }
      await fetchData();
      closeModal();
    } catch (err) {
      if (errEl) {
        errEl.textContent =
          err instanceof Error ? err.message : 'Unable to save product.';
        errEl.classList.remove('hidden');
      }
    }
  });
}

AuthModel.subscribe(async (state) => {
  if (state.ready && state.isAdmin && state.uid && loadedForUid !== state.uid) {
    loadedForUid = state.uid;
    try {
      await fetchData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load store data', 'error');
    }
  }
  render();
});
