import { CATEGORIES, HERO_IMAGE, escapeHtml } from '../../models/constants';
import type { Product } from '../../models/types';
import { Icons } from '../components/Icons';
import { renderProductCard } from '../components/ProductCardView';

export type HomeTab = 'featured' | 'bestsellers' | 'new';

export const HomeView = {
  render(products: Product[], activeTab: HomeTab, usingPreview: boolean): string {
    const featured = products.filter((p) => p.featured).slice(0, 6);
    const bestsellers = products.filter((p) => p.bestseller).slice(0, 6);
    const newArrivals = products.filter((p) => p.newArrival).slice(0, 6);

    const activeProducts =
      activeTab === 'bestsellers'
        ? bestsellers.length
          ? bestsellers
          : products.slice(0, 6)
        : activeTab === 'new'
        ? newArrivals.length
          ? newArrivals
          : products.slice(0, 6)
        : featured.length
        ? featured
        : products.slice(0, 6);

    const giftSpotlight =
      products.find((p) => p.category === 'gift-boxes') || products[0];

    return `
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-12 sm:pb-16">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div class="lg:col-span-5 flex flex-col justify-center space-y-6">
            <p class="text-sm font-medium text-[var(--color-accent)]">
              Small-batch Indian sweets & crunch snacks
            </p>
            <h1 class="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.06] tracking-tight text-[var(--color-ink)]">
              Old-school mithai. Fresh crunch energy.
            </h1>
            <p class="text-base sm:text-lg text-[var(--color-ink-muted)] leading-relaxed max-w-md">
              Hand-tempered rose pistachio chocolate, fiery Bombay namkeen, ghee-roasted ladoos, and gift boxes made to share right out of the pack.
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <a href="/shop.html" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[var(--color-accent-hover)] transition-colors whitespace-nowrap">
                Shop Now ${Icons.arrowRight}
              </a>
              <a href="/shop.html?category=gift-boxes" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-ink)] text-sm font-semibold hover:border-[var(--color-ink)] transition-colors whitespace-nowrap">
                Browse Gift Boxes
              </a>
            </div>
            <div class="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 text-xs text-[var(--color-ink-muted)] border-t border-[var(--color-line)]">
              <span>100% Vegetarian</span>
              <span aria-hidden="true">·</span>
              <span>25% less sugar in mithai</span>
              <span aria-hidden="true">·</span>
              <span>Ships pan-India</span>
            </div>
          </div>

          <div class="lg:col-span-7">
            <div class="relative h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[460px] rounded-2xl overflow-hidden bg-[var(--color-surface-muted)]">
              <img
                src="${HERO_IMAGE}"
                alt="Spread of golden motichoor ladoos, rose pistachio dark chocolate bark, spiced namkeen mix, and silver-leaf kaju katli"
                referrerPolicy="no-referrer"
                class="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-[var(--color-line)]">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <h2 class="font-display text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">Shop by category</h2>
            <p class="text-sm text-[var(--color-ink-muted)] mt-1">Sweet, spicy, nutty, or gift-ready.</p>
          </div>
          <a href="/shop.html" class="text-sm font-semibold text-[var(--color-accent)] hover:underline inline-flex items-center gap-1.5 whitespace-nowrap">
            View full catalog ${Icons.arrowRight}
          </a>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          ${CATEGORIES.map(
            (cat) => `
            <a href="/shop.html?category=${cat.id}" class="group block rounded-2xl bg-[var(--color-surface)] border border-[var(--color-line)] overflow-hidden card-lift">
              <div class="aspect-[4/3] bg-[var(--color-surface-muted)] overflow-hidden relative">
                <img src="${cat.image}" alt="${escapeHtml(cat.label)}" referrerPolicy="no-referrer" loading="lazy" class="img-zoom w-full h-full object-cover" onerror="this.style.display='none'">
              </div>
              <div class="p-3.5">
                <p class="font-display font-bold text-base text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">${escapeHtml(cat.label)}</p>
                <p class="text-xs text-[var(--color-ink-muted)] mt-0.5 line-clamp-1">${escapeHtml(cat.blurb)}</p>
              </div>
            </a>
          `
          ).join('')}
        </div>
      </section>

      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            <h2 class="font-display text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">Crowd favorites & fresh drops</h2>
            <p class="text-sm text-[var(--color-ink-muted)] mt-1">
              Handpicked snacks and sweets ready to ship today${usingPreview ? ' · Preview catalog until staff publishes live items' : ''}.
            </p>
          </div>

          <div role="tablist" aria-label="Product collections" class="inline-flex items-center p-1 bg-[var(--color-surface-muted)] rounded-xl self-start">
            ${(
              [
                ['featured', 'Featured'],
                ['bestsellers', 'Bestsellers'],
                ['new', 'New Arrivals'],
              ] as [HomeTab, string][]
            )
              .map(
                ([key, label]) => `
              <button
                type="button"
                role="tab"
                aria-selected="${activeTab === key}"
                data-home-tab="${key}"
                class="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === key
                    ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                    : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }"
              >${label}</button>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          ${activeProducts.map((p) => renderProductCard(p)).join('')}
        </div>
      </section>

      ${
        giftSpotlight
          ? `
        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div class="rounded-3xl bg-[var(--color-surface-muted)] border border-[var(--color-line)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div class="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-5">
              <p class="text-sm font-medium text-[var(--color-accent)]">Curated gifting</p>
              <h2 class="font-display text-3xl sm:text-4xl font-extrabold text-[var(--color-ink)] leading-tight">
                One box that actually makes the whole group chat happy.
              </h2>
              <p class="text-base text-[var(--color-ink-muted)] leading-relaxed max-w-lg">
                Mix single-origin dark chocolate squares, saffron motichoor ladoos, kaju katli, and chili-roasted cashews in rigid keepsake boxes built for birthdays, Diwali, and hostel care packages.
              </p>
              <div class="flex flex-wrap gap-3 pt-1">
                <a href="/product.html?id=${encodeURIComponent(giftSpotlight.id)}" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--color-ink)] text-white text-sm font-semibold hover:bg-[var(--color-accent)] transition-colors whitespace-nowrap">
                  Explore Gift Box ${Icons.arrowRight}
                </a>
                <a href="/about.html" class="inline-flex items-center px-5 py-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-ink)] transition-colors whitespace-nowrap">
                  Our Story
                </a>
              </div>
            </div>
            <div class="lg:col-span-6 min-h-[280px] lg:min-h-[380px] relative">
              <img src="${escapeHtml(giftSpotlight.images[0] || '')}" alt="${escapeHtml(giftSpotlight.name)}" referrerPolicy="no-referrer" loading="lazy" class="w-full h-full object-cover" onerror="this.style.display='none'">
            </div>
          </div>
        </section>
      `
          : ''
      }
    `;
  },
};
