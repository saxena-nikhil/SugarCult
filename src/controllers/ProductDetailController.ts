import { CartModel } from '../models/CartModel';
import { ProductModel } from '../models/ProductModel';
import type { Product } from '../models/types';
import { ProductDetailView } from '../views/pages/ProductDetailView';
import { bindQuickAddButtons, mountShell, openCartDrawer, showToast } from './AppController';

const main = mountShell('shop');

const params = new URLSearchParams(window.location.search);
const productId = params.get('id') || '';

let product: Product | null = null;
let related: Product[] = [];
let selectedOptionIndex = 0;
let selectedImageIndex = 0;
let quantity = 1;

function render(): void {
  if (!product) {
    main.innerHTML = ProductDetailView.renderNotFound();
    return;
  }
  document.title = `${product.name} — www.SugarCult.com`;
  main.innerHTML = ProductDetailView.render(
    product,
    selectedOptionIndex,
    selectedImageIndex,
    quantity,
    related
  );

  main.querySelectorAll<HTMLButtonElement>('[data-pdp-img]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedImageIndex = Number(btn.dataset.pdpImg) || 0;
      render();
    });
  });

  main.querySelectorAll<HTMLButtonElement>('[data-pdp-option]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedOptionIndex = Number(btn.dataset.pdpOption) || 0;
      quantity = 1;
      render();
    });
  });

  const activeOpt = product.options[selectedOptionIndex] || {
    label: product.weightLabel || 'Standard Pack',
    priceDelta: 0,
    stock: product.stock,
  };
  const maxStock = Math.max(0, Math.min(product.stock, activeOpt.stock || product.stock));

  document.getElementById('pdp-qty-dec')?.addEventListener('click', () => {
    quantity = Math.max(1, quantity - 1);
    render();
  });

  document.getElementById('pdp-qty-inc')?.addEventListener('click', () => {
    quantity = Math.min(Math.max(1, maxStock), quantity + 1);
    render();
  });

  const handleAdd = () => {
    if (!product) return;
    const added = CartModel.addItem(product, activeOpt, quantity);
    if (added) {
      showToast(`Added ${quantity} × ${product.name}`, 'success');
      openCartDrawer();
    } else {
      showToast('This option is currently out of stock.', 'error');
    }
  };

  document.getElementById('pdp-add-to-cart')?.addEventListener('click', handleAdd);
  document.getElementById('pdp-mobile-add')?.addEventListener('click', handleAdd);

  bindQuickAddButtons(main, related);
}

async function init(): Promise<void> {
  if (!productId) {
    render();
    return;
  }
  const [loaded, all] = await Promise.all([
    ProductModel.getById(productId),
    ProductModel.listPublished(20),
  ]);
  product = loaded;
  related = all.products
    .filter((p) => p.id !== product?.id)
    .sort((a, b) => Number(b.category === product?.category) - Number(a.category === product?.category))
    .slice(0, 3);
  render();
}

void init();
