import { CATEGORY_IMAGES, escapeHtml, HERO_IMAGE, SUPPORT_EMAIL } from '../../models/constants';
import type { AuthState } from '../../models/types';
import { Icons } from '../components/Icons';
import { renderAuthForm, type AuthMode } from '../components/AuthFormView';

export interface ContactAuthUi {
  mode: AuthMode;
  error: string | null;
  notice: string | null;
  prefillEmail: string;
}

export const StaticPagesView = {
  renderAbout(): string {
    return `
      <article class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 space-y-14">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div class="lg:col-span-6 space-y-5">
            <p class="text-sm font-medium text-[var(--color-accent)]">Our Story</p>
            <h1 class="font-display text-4xl sm:text-5xl font-extrabold leading-tight text-[var(--color-ink)]">
              Built for the generation that loves chai, dark chocolate & extra crunch.
            </h1>
            <p class="text-base text-[var(--color-ink-muted)] leading-relaxed">
              SugarCult (www.SugarCult.com) started in a cramped Bengaluru test kitchen with one simple frustration: why did festive sweets feel overwhelmingly sugary and namkeen feel stuck in 1998?
            </p>
            <p class="text-base text-[var(--color-ink-muted)] leading-relaxed">
              Today we roast besan in brass kadhais, temper single-origin Idukki cocoa with cardamom and rose petals, and tumble crispy sev with whole cashews and toasted curry leaves — all packed fresh in bold boxes built for sharing.
            </p>
            <a href="/shop.html" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[var(--color-accent-hover)] transition-colors">
              Taste the Menu ${Icons.arrowRight}
            </a>
          </div>
          <div class="lg:col-span-6 aspect-[4/3] rounded-2xl overflow-hidden bg-[var(--color-surface-muted)]">
            <img src="${HERO_IMAGE}" alt="SugarCult table spread with sweets, chocolates, and namkeen" referrerpolicy="no-referrer" class="w-full h-full object-cover">
          </div>
        </div>

        <section class="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 border-t border-[var(--color-line)]">
          <div class="space-y-2">
            <h2 class="font-display text-xl font-bold text-[var(--color-ink)]">01. Real ghee, zero palm oil</h2>
            <p class="text-sm text-[var(--color-ink-muted)] leading-relaxed">Every ladoo and sweet uses pure cow ghee and stone-ground nuts. Our namkeen is small-batch fried in cold-pressed groundnut oil.</p>
          </div>
          <div class="space-y-2">
            <h2 class="font-display text-xl font-bold text-[var(--color-ink)]">02. Balanced sweetness</h2>
            <p class="text-sm text-[var(--color-ink-muted)] leading-relaxed">We cut sugar by roughly 25% across our kaju katli and motichoor recipes so saffron, pistachio, and toasted gram flour shine through.</p>
          </div>
          <div class="space-y-2">
            <h2 class="font-display text-xl font-bold text-[var(--color-ink)]">03. Packed to order</h2>
            <p class="text-sm text-[var(--color-ink-muted)] leading-relaxed">Boxes leave our kitchens within 48 hours in nitrogen-flushed pouches and insulated liners so every bite lands crisp.</p>
          </div>
        </section>

        <section class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="aspect-[4/3] rounded-2xl overflow-hidden"><img src="${CATEGORY_IMAGES.chocolate}" alt="Dark chocolate bark" referrerpolicy="no-referrer" class="w-full h-full object-cover"></div>
          <div class="aspect-[4/3] rounded-2xl overflow-hidden"><img src="${CATEGORY_IMAGES.namkeen}" alt="Spiced namkeen" referrerpolicy="no-referrer" class="w-full h-full object-cover"></div>
          <div class="aspect-[4/3] rounded-2xl overflow-hidden"><img src="${CATEGORY_IMAGES.ladoo}" alt="Hand-rolled ladoos" referrerpolicy="no-referrer" class="w-full h-full object-cover"></div>
          <div class="aspect-[4/3] rounded-2xl overflow-hidden"><img src="${CATEGORY_IMAGES.sweets}" alt="Assorted mithai" referrerpolicy="no-referrer" class="w-full h-full object-cover"></div>
        </section>
      </article>
    `;
  },

  renderContact(authState: AuthState, authUi?: ContactAuthUi): string {
    return `
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div class="lg:col-span-5 space-y-6">
          <div>
            <p class="text-sm font-medium text-[var(--color-accent)]">Say hello</p>
            <h1 class="font-display text-4xl font-extrabold text-[var(--color-ink)] mt-1">Contact Us</h1>
            <p class="text-base text-[var(--color-ink-muted)] mt-2 leading-relaxed">
              Questions about an order, custom wedding favors, college club drops, or corporate gifting? Drop us a note and our kitchen crew replies within one business day.
            </p>
          </div>
          <div class="space-y-4 pt-4 border-t border-[var(--color-line)] text-sm">
            <div>
              <p class="font-semibold text-[var(--color-ink)]">Support email</p>
              <p class="text-[var(--color-ink-muted)]">${SUPPORT_EMAIL}</p>
            </div>
            <div>
              <p class="font-semibold text-[var(--color-ink)]">Kitchen hours</p>
              <p class="text-[var(--color-ink-muted)]">Mon–Sat, 9:30 AM – 7:00 PM IST</p>
            </div>
            <div>
              <p class="font-semibold text-[var(--color-ink)]">Studio address</p>
              <p class="text-[var(--color-ink-muted)]">12th Main Indiranagar, Bengaluru 560038</p>
            </div>
          </div>
          <div class="flex items-center gap-3 pt-2">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" class="w-10 h-10 rounded-lg border border-[var(--color-line)] inline-flex items-center justify-center hover:border-[var(--color-ink)]">${Icons.instagram}</a>
            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube" class="w-10 h-10 rounded-lg border border-[var(--color-line)] inline-flex items-center justify-center hover:border-[var(--color-ink)]">${Icons.youtube}</a>
            <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X" class="w-10 h-10 rounded-lg border border-[var(--color-line)] inline-flex items-center justify-center hover:border-[var(--color-ink)]">${Icons.xSocial}</a>
          </div>
        </div>

        <div class="lg:col-span-7 bg-[var(--color-surface)] border border-[var(--color-line)] rounded-2xl p-6 sm:p-8 space-y-5">
          ${
            !authState.uid && authUi
              ? `<div class="rounded-xl bg-[var(--color-surface-muted)] p-5 space-y-3">
                  <p class="text-sm font-medium text-[var(--color-ink)]">Sign in with your email address or Google to send a verified inquiry straight to our staff inbox.</p>
                  ${renderAuthForm({
                    prefix: 'contact',
                    mode: authUi.mode,
                    emailPlaceholder: 'you@yourdomain.com',
                    error: authUi.error,
                    notice: authUi.notice,
                    prefillEmail: authUi.prefillEmail,
                  })}
                </div>`
              : ''
          }
          <form id="contact-form" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="ct-name" class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Your name</label>
                <input id="ct-name" name="name" required minlength="2" maxlength="100" value="${escapeHtml(authState.displayName || '')}" class="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" />
              </div>
              <div>
                <label for="ct-email" class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Email</label>
                <input id="ct-email" name="email" type="email" required maxlength="160" value="${escapeHtml(authState.email || '')}" class="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" />
              </div>
            </div>
            <div>
              <label for="ct-topic" class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Topic</label>
              <select id="ct-topic" name="topic" class="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]">
                <option value="Order support">Order support</option>
                <option value="Gift & bulk orders">Gift & bulk orders</option>
                <option value="Allergens & ingredients">Allergens & ingredients</option>
                <option value="General feedback">General feedback</option>
              </select>
            </div>
            <div>
              <label for="ct-msg" class="block text-xs font-medium text-[var(--color-ink-muted)] mb-1">Message</label>
              <textarea id="ct-msg" name="message" rows="5" required minlength="10" maxlength="1500" class="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--color-line)] bg-[var(--color-canvas)]" placeholder="Tell us how we can help..."></textarea>
            </div>
            <div id="contact-feedback" class="hidden text-sm rounded-xl px-4 py-3"></div>
            <button type="submit" ${!authState.uid ? 'disabled' : ''} class="px-6 py-3 rounded-xl text-sm font-semibold cursor-pointer ${!authState.uid ? 'bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)] cursor-not-allowed' : 'bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)]'}">
              Send Message
            </button>
          </form>
        </div>
      </div>
    `;
  },

  renderFaq(): string {
    const items = [
      {
        q: 'Are all SugarCult snacks and sweets vegetarian?',
        a: 'Yes — our entire kitchen is 100% vegetarian and egg-free. Some chocolates and traditional mithai contain dairy (pure ghee, milk solids) and tree nuts (cashews, pistachios, almonds).',
      },
      {
        q: 'How fresh are the ladoos and kaju katli when they arrive?',
        a: 'We pack orders in small batches within 48 hours of dispatch. Motichoor ladoos stay best for 10 days refrigerated, while besan ladoos keep fresh for 21 days airtight and namkeen stays crisp for up to 60 days.',
      },
      {
        q: 'Will dark chocolate melt during delivery?',
        a: 'We ship chocolate orders in insulated foil pouches with temperature-friendly gel liners during warm months. Pop them into a cool room for 20 minutes before opening if delivered on a hot afternoon.',
      },
      {
        q: 'Can I customize a gift box for birthdays or college fests?',
        a: 'Absolutely! For bulk orders of 10+ gift boxes or custom sleeves, send us a message from the Contact page with your date and preferred mix.',
      },
      {
        q: 'Do you store my card or banking details?',
        a: 'No. We never store raw card numbers, CVVs, or UPI PINs. Our checkout saves only non-sensitive payment status and masked confirmation references.',
      },
      {
        q: 'Which promo codes are currently active?',
        a: 'Use FIRSTBITE for 15% off orders over ₹300, SWEET10 for 10% off over ₹200, or HOSTEL20 for 20% off orders above ₹1,200.',
      },
    ];

    return `
      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 space-y-8">
        <div>
          <p class="text-sm font-medium text-[var(--color-accent)]">Help Center</p>
          <h1 class="font-display text-4xl font-extrabold text-[var(--color-ink)] mt-1">Frequently Asked Questions</h1>
        </div>
        <div class="divide-y divide-[var(--color-line)] border-y border-[var(--color-line)]">
          ${items
            .map(
              (item) => `
            <details class="group py-5">
              <summary class="flex items-center justify-between gap-4 cursor-pointer list-none font-display text-lg font-bold text-[var(--color-ink)]">
                <span>${escapeHtml(item.q)}</span>
                <span class="transition-transform group-open:rotate-180 shrink-0">${Icons.chevronDown}</span>
              </summary>
              <p class="text-sm sm:text-base text-[var(--color-ink-muted)] mt-3 leading-relaxed">${escapeHtml(item.a)}</p>
            </details>
          `
            )
            .join('')}
        </div>
        <p class="text-sm text-[var(--color-ink-muted)]">Still stuck? <a href="/contact.html" class="font-semibold text-[var(--color-accent)] underline">Send our team a note</a>.</p>
      </div>
    `;
  },

  renderDeliveryReturns(): string {
    return `
      <article class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 space-y-8">
        <div>
          <p class="text-sm font-medium text-[var(--color-accent)]">Policies</p>
          <h1 class="font-display text-4xl font-extrabold text-[var(--color-ink)] mt-1">Delivery & Returns</h1>
          <p class="text-sm text-[var(--color-ink-muted)] mt-2">Last updated December 2026</p>
        </div>

        <section class="space-y-3 text-base text-[var(--color-ink-muted)] leading-relaxed">
          <h2 class="font-display text-2xl font-bold text-[var(--color-ink)]">Shipping speeds & fees</h2>
          <p>Orders over <strong class="text-[var(--color-ink)]">₹799</strong> qualify for free standard shipping pan-India. Orders below ₹799 carry a flat ₹59 delivery fee.</p>
          <p>Most boxes dispatch within 24–48 business hours. Metro cities (Bengaluru, Mumbai, Delhi NCR, Hyderabad, Pune, Chennai) typically deliver in 2–4 days; other pincodes take 4–7 days.</p>
        </section>

        <section class="space-y-3 text-base text-[var(--color-ink-muted)] leading-relaxed pt-6 border-t border-[var(--color-line)]">
          <h2 class="font-display text-2xl font-bold text-[var(--color-ink)]">Perishable food returns & refunds</h2>
          <p>Because our sweets, ladoos, chocolates, and namkeen are freshly made food items, we cannot accept physical returns once delivered.</p>
          <p>However, if anything arrives damaged, melted severely, expired, or incorrect, message us within <strong class="text-[var(--color-ink)]">48 hours of delivery</strong> with your order number and a quick photo. We will send a free replacement box or issue a full refund immediately.</p>
        </section>

        <section class="space-y-3 text-base text-[var(--color-ink-muted)] leading-relaxed pt-6 border-t border-[var(--color-line)]">
          <h2 class="font-display text-2xl font-bold text-[var(--color-ink)]">Order cancellations</h2>
          <p>You can cancel an order before it moves to the “Packing” stage. Once dispatched, cancellations are no longer possible, but our team is happy to help update delivery instructions.</p>
        </section>
      </article>
    `;
  },

  renderPrivacy(): string {
    return `
      <article class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 space-y-8">
        <div>
          <p class="text-sm font-medium text-[var(--color-accent)]">Policies</p>
          <h1 class="font-display text-4xl font-extrabold text-[var(--color-ink)] mt-1">Privacy Policy</h1>
          <p class="text-sm text-[var(--color-ink-muted)] mt-2">Last updated December 2026</p>
        </div>

        <section class="space-y-3 text-base text-[var(--color-ink-muted)] leading-relaxed">
          <h2 class="font-display text-2xl font-bold text-[var(--color-ink)]">Information we collect</h2>
          <p>When you sign in with Google and place an order, we collect only the details needed to pack and ship your treats: your name, email address, phone number, and delivery address, plus your order history.</p>
          <p>Shopping cart preferences are stored locally in your browser via <code class="font-mono text-xs bg-[var(--color-surface-muted)] px-1.5 py-0.5 rounded">localStorage</code> so your bag persists between pages.</p>
        </section>

        <section class="space-y-3 text-base text-[var(--color-ink-muted)] leading-relaxed pt-6 border-t border-[var(--color-line)]">
          <h2 class="font-display text-2xl font-bold text-[var(--color-ink)]">Payment safety</h2>
          <p>We <strong class="text-[var(--color-ink)]">never store, log, or expose</strong> raw credit/debit card numbers, CVV codes, expiry dates, bank account passwords, or UPI PINs. Orders record only the selected method, payment status, and a masked non-sensitive reference string.</p>
        </section>

        <section class="space-y-3 text-base text-[var(--color-ink-muted)] leading-relaxed pt-6 border-t border-[var(--color-line)]">
          <h2 class="font-display text-2xl font-bold text-[var(--color-ink)]">Access control</h2>
          <p>Database security rules ensure that customer order records and delivery addresses are strictly isolated: only the account that placed an order and authorized store admins can view it.</p>
          <p>To request deletion of your contact inquiries or account data, reach out via our <a href="/contact.html" class="font-semibold text-[var(--color-accent)] underline">Contact page</a>.</p>
        </section>
      </article>
    `;
  },
};
