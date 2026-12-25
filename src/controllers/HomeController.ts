import { ProductModel } from '../models/ProductModel';
import type { Product } from '../models/types';
import { HomeView, type HomeTab } from '../views/pages/HomeView';
import { bindQuickAddButtons, mountShell } from './AppController';

const main = mountShell('home');
let products: Product[] = [];
let usingPreview = false;
let activeTab: HomeTab = 'featured';

function render(): void {
  main.innerHTML = HomeView.render(products, activeTab, usingPreview);
  main.querySelectorAll<HTMLButtonElement>('[data-home-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = (btn.dataset.homeTab as HomeTab) || 'featured';
      render();
    });
  });
  bindQuickAddButtons(main, products);
}

async function init(): Promise<void> {
  const result = await ProductModel.listPublished(30);
  products = result.products;
  usingPreview = result.usingPreview;
  render();
}

void init();
