import { AuthModel } from '../models/AuthModel';
import { CartModel } from '../models/CartModel';
import { escapeHtml } from '../models/constants';
import type { Product } from '../models/types';
import { LayoutView, type NavKey } from '../views/components/LayoutView';

const PROMO_DISMISS_KEY = 'sugarcult_promo_dismissed';

export function showToast(message: string, tone: 'neutral' | 'success' | 'error' = 'neutral'): void {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const el = document.createElement('div');
  const bg =
    tone === 'success'
      ? 'bg-[var(--color-pistachio)] text-white'
      : tone === 'error'
      ? 'bg-[var(--color-danger)] text-white'
      : 'bg-[var(--color-ink)] text-white';
  el.className = `toast-enter pointer-events-auto rounded-xl px-4 py-3 text-sm font-medium shadow-lg ${bg}`;
  el.textContent = message;
  region.appendChild(el);
  window.setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    el.style.transition = 'opacity 180ms ease, transform 180ms ease';
    window.setTimeout(() => el.remove(), 200);
  }, 2800);
}

export function openCartDrawer(): void {
  const overlay = document.getElementById('cart-drawer-overlay');
  if (overlay) {
    overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }
}

export function closeCartDrawer(): void {
  const overlay = document.getElementById('cart-drawer-overlay');
  if (overlay) {
    overlay.classList.add('hidden');
    document.body.style.overflow = '';
  }
}

export function mountShell(activeNav: NavKey): HTMLElement {
  AuthModel.init();

  const headerSlot = document.getElementById('app-header');
  const footerSlot = document.getElementById('app-footer');
  const drawerSlot = document.getElementById('app-drawer');
  const mainSlot = document.getElementById('app-main');

  const dismissed =
    typeof window !== 'undefined' &&
    window.sessionStorage.getItem(PROMO_DISMISS_KEY) === '1';

  const initialTotals = CartModel.getTotals();

  if (headerSlot) {
    headerSlot.innerHTML =
      LayoutView.renderPromoBar(dismissed) +
      LayoutView.renderHeader(activeNav, initialTotals.itemCount);
  }
  if (footerSlot) {
    footerSlot.innerHTML = LayoutView.renderFooter();
  }

  const renderDrawer = () => {
    if (!drawerSlot) return;
    const wasOpen =
      !document.getElementById('cart-drawer-overlay')?.classList.contains('hidden') &&
      Boolean(document.getElementById('cart-drawer-overlay'));
    drawerSlot.innerHTML = LayoutView.renderCartDrawer(
      CartModel.getItems(),
      CartModel.getTotals()
    );
    if (wasOpen) openCartDrawer();
    bindDrawerEvents();
  };

  const bindDrawerEvents = () => {
    drawerSlot?.querySelectorAll('[data-close-cart-drawer]').forEach((el) => {
      el.addEventListener('click', closeCartDrawer);
    });
    drawerSlot?.querySelectorAll<HTMLButtonElement>('[data-drawer-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.drawerInc || '';
        const item = CartModel.getItems().find((i) => i.key === key);
        if (item) CartModel.updateQuantity(key, item.quantity + 1);
      });
    });
    drawerSlot?.querySelectorAll<HTMLButtonElement>('[data-drawer-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.drawerDec || '';
        const item = CartModel.getItems().find((i) => i.key === key);
        if (item) CartModel.updateQuantity(key, item.quantity - 1);
      });
    });
    drawerSlot?.querySelectorAll<HTMLButtonElement>('[data-drawer-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.drawerRemove || '';
        CartModel.removeItem(key);
        showToast('Removed from bag');
      });
    });
  };

  renderDrawer();

  CartModel.subscribe((_items, totals) => {
    const countEl = document.getElementById('header-cart-count');
    if (countEl) countEl.textContent = String(totals.itemCount);
    renderDrawer();
  });

  document.getElementById('dismiss-promo-btn')?.addEventListener('click', () => {
    document.getElementById('promo-banner')?.remove();
    try {
      window.sessionStorage.setItem(PROMO_DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  });

  document.getElementById('open-cart-drawer-btn')?.addEventListener('click', openCartDrawer);

  const mobileOverlay = document.getElementById('mobile-nav-overlay');
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  mobileToggle?.addEventListener('click', () => {
    mobileOverlay?.classList.remove('hidden');
    mobileToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  });
  mobileOverlay?.querySelectorAll('[data-close-mobile-nav]').forEach((el) => {
    el.addEventListener('click', () => {
      mobileOverlay.classList.add('hidden');
      mobileToggle?.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCartDrawer();
      mobileOverlay?.classList.add('hidden');
      document.body.style.overflow = '';
    }
  });

  if (!mainSlot) {
    throw new Error('Missing #app-main container');
  }
  return mainSlot;
}

export function bindQuickAddButtons(container: HTMLElement, products: Product[]): void {
  container.querySelectorAll<HTMLButtonElement>('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.quickAdd;
      const product = products.find((p) => p.id === id);
      if (!product) return;
      const added = CartModel.addItem(product);
      if (added) {
        showToast(`Added ${escapeHtml(product.name)}`, 'success');
        openCartDrawer();
      } else {
        showToast('Sorry, this item is out of stock.', 'error');
      }
    });
  });
}
