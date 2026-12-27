import type { Product, ProductCategory } from './types';

export const BRAND_NAME = 'SugarCult';
export const SITE_DOMAIN = 'www.SugarCult.com';
export const SUPPORT_EMAIL = 'hello@sugarcult.com';
export const CONTACT_INBOX_EMAIL = 'lalita.saxena@sugarcult.in';
export const ADMIN_BOOTSTRAP_EMAILS = [
  'nikhil.neel.saxena@gmail.com',
  'lalita.saxena@sugarcult.in',
];
export const FREE_DELIVERY_THRESHOLD = 799;
export const STANDARD_DELIVERY_FEE = 59;

export const HERO_IMAGE = '/src/assets/images/hero_mithai_spread_1798172809819.jpg';
export const LOGO_HEADER_IMAGE = '/src/assets/images/sugarcult_logo_header.png';
export const CHOCOLATE_STICKS_IMAGE = '/src/assets/images/sugarcult_chocolate_sticks_1798232026663.jpg';
export const DRY_FRUITS_CHOCOLATE_IMAGE = '/src/assets/images/sugarcult_dry_fruits_chocolate_1798234372425.jpg';
export const MINI_CHOCOLATE_BITES_IMAGE = '/src/assets/images/sugarcult_mini_chocolate_bites_1798235411430.jpg';
export const CHOCOLATE_DECORATE_IMAGE = '/src/assets/images/sugarcult_chocolate_decorate_1798271569001.jpg';
export const BUTTERSCOTCH_BISCUIT_IMAGE = '/src/assets/images/sugarcult_butterscotch_biscuit_1798283293565.jpg';
export const CHOCOLATE_STICKS_MIX_IMAGE = '/src/assets/images/sugarcult_chocolate_sticks_mix_fixed_1798378905449.jpg';
export const PEANUT_BUTTER_DARK_CHOC_IMAGE = '/src/assets/images/sugarcult_peanut_butter_dark_choc_1798379452745.jpg';
export const BLUEBERRY_WHITE_CHOC_IMAGE = '/src/assets/images/sugarcult_blueberry_white_choc_1798379581704.jpg';
export const OREO_WHITE_CHOC_IMAGE = '/src/assets/images/sugarcult_oreo_white_choc_1798379839688.jpg';
export const BISCOFF_DARK_CHOC_IMAGE = '/src/assets/images/sugarcult_biscoff_dark_choc_1798379908874.jpg';

export const CATEGORY_IMAGES: Record<ProductCategory, string> = {
  chocolate: '/src/assets/images/product_chocolate_bark_1798172811161.jpg',
  namkeen: '/src/assets/images/product_namkeen_mix_1798172810146.jpg',
  ladoo: '/src/assets/images/product_besan_ladoo_1798172811430.jpg',
  sweets: '/src/assets/images/product_kaju_sweets_1798172808471.jpg',
  'gift-boxes': '/src/assets/images/product_gift_box_1798172811805.jpg',
};

export const CATEGORIES: { id: ProductCategory; label: string; blurb: string; image: string }[] = [
  {
    id: 'chocolate',
    label: 'Chocolate',
    blurb: 'Single-origin dark bars, rose pistachio bark, chai truffles.',
    image: CATEGORY_IMAGES.chocolate,
  },
  {
    id: 'namkeen',
    label: 'Namkeen',
    blurb: 'Small-batch sev, spiced cashews, chili crunch mixtures.',
    image: CATEGORY_IMAGES.namkeen,
  },
  {
    id: 'ladoo',
    label: 'Ladoo',
    blurb: 'Hand-rolled motichoor and slow-roasted ghee besan ladoo.',
    image: CATEGORY_IMAGES.ladoo,
  },
  {
    id: 'sweets',
    label: 'Sweets',
    blurb: 'Fresh kaju katli, rose barfi, pistachio rolls, milk peda.',
    image: CATEGORY_IMAGES.sweets,
  },
  {
    id: 'gift-boxes',
    label: 'Gift Boxes',
    blurb: 'Curated tasting boxes ready for birthdays, hostels & festivals.',
    image: CATEGORY_IMAGES['gift-boxes'],
  },
];

export const CATEGORY_LABEL_MAP: Record<ProductCategory, string> = {
  chocolate: 'Chocolate',
  namkeen: 'Namkeen',
  ladoo: 'Ladoo',
  sweets: 'Sweets',
  'gift-boxes': 'Gift Boxes',
};

export const PROMO_CODES: Record<string, { percent: number; label: string; minSubtotal: number }> = {
  FIRSTBITE: { percent: 15, label: '15% off your order', minSubtotal: 300 },
  SWEET10: { percent: 10, label: '10% off sweets & snacks', minSubtotal: 200 },
  HOSTEL20: { percent: 20, label: '20% off big snack drops', minSubtotal: 1200 },
};

// Validation limits synced verbatim with firebase-blueprint.json
export const FIELD_LIMITS = {
  nameMin: 2,
  nameMax: 120,
  slugPattern: /^[a-z0-9-]+$/,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  orderNumberPattern: /^[A-Z0-9-]+$/,
  descriptionMin: 10,
  descriptionMax: 1200,
  shortNoteMax: 140,
  badgeMax: 40,
  ingredientsMax: 400,
  shelfLifeMax: 80,
  weightLabelMax: 60,
  maxImages: 6,
  maxOptions: 10,
  customerNameMax: 100,
  emailMax: 160,
  phoneMax: 20,
  addressMax: 240,
  cityMax: 80,
  stateMax: 80,
  postalMax: 16,
  deliveryNoteMax: 240,
  messageMin: 10,
  messageMax: 1500,
  topicMax: 80,
} as const;

export const SEED_PRODUCTS: Omit<Product, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'rose-pistachio-dark-bark',
    name: 'Rose Pistachio Dark Bark',
    slug: 'rose-pistachio-dark-bark',
    category: 'chocolate',
    shortNote: '68% single-origin cocoa with roasted green pistachios & flaky sea salt',
    description:
      'Snap-worthy 68% Idukki dark chocolate hand-tempered in small batches and generously topped with Iranian green pistachios, crushed green cardamom, dried Damask rose petals, and flaky coastal sea salt.',
    price: 349,
    compareAtPrice: 399,
    stock: 42,
    status: 'published',
    badge: 'Bestseller',
    featured: true,
    bestseller: true,
    newArrival: false,
    images: [CATEGORY_IMAGES.chocolate, HERO_IMAGE],
    options: [
      { label: '150g Pouch', priceDelta: 0, stock: 28 },
      { label: '300g Party Slab', priceDelta: 280, stock: 14 },
    ],
    ingredients: 'Dark cocoa mass, cane sugar, cocoa butter, pistachios, rose petals, cardamom, sea salt.',
    shelfLife: '90 days in a cool, dry place',
    weightLabel: '150g',
    createdBy: 'seed',
  },
  {
    id: 'masala-chai-milk-truffle-bar',
    name: 'Masala Chai Milk Chocolate Bar',
    slug: 'masala-chai-milk-truffle-bar',
    category: 'chocolate',
    shortNote: 'Creamy milk chocolate infused with ginger, clove & black tea',
    description:
      'Your 4 PM chai break reimagined as a velvety milk chocolate bar. Steeped slowly with crushed Assam tea leaves, toasted cinnamon, green cardamom, and a tiny kick of dried ginger.',
    price: 299,
    compareAtPrice: 340,
    stock: 35,
    status: 'published',
    badge: 'New',
    featured: false,
    bestseller: false,
    newArrival: true,
    images: [CATEGORY_IMAGES.chocolate, CATEGORY_IMAGES['gift-boxes']],
    options: [
      { label: '100g Single Bar', priceDelta: 0, stock: 22 },
      { label: 'Pack of 2 Bars', priceDelta: 250, stock: 13 },
    ],
    ingredients: 'Cocoa butter, whole milk powder, cocoa solids, Assam tea extract, ginger, cardamom, cinnamon.',
    shelfLife: '90 days',
    weightLabel: '100g',
    createdBy: 'seed',
  },
  {
    id: 'chocolate-sticks-4-pcs-pack',
    name: 'Chocolate Sticks (4 pcs Pack)',
    slug: 'chocolate-sticks-4-pcs-pack',
    category: 'chocolate',
    shortNote: 'Four homemade chocolate sticks: Tutti Fruiti, Cherry, Paan & Crunchy Rice Ball',
    description:
      'Homemade with love in small batches, this assorted 4-piece pack brings together four individually wrapped chocolate sticks for every craving: creamy white chocolate studded with colorful Tutti Fruiti, rich dark chocolate topped with candied Cherry and chopped almonds, refreshing white chocolate Paan finished with crushed pistachios, and dark chocolate loaded with Crunchy Rice Balls. A perfect treat for chocolate lovers.',
    price: 145,
    stock: 30,
    status: 'published',
    badge: 'New',
    featured: true,
    bestseller: false,
    newArrival: true,
    images: [CHOCOLATE_STICKS_IMAGE],
    options: [{ label: '4 pcs Assorted Pack', priceDelta: 0, stock: 30 }],
    ingredients:
      'Dark and white chocolate, tutti frutti, candied cherry, almonds, paan flavor, pistachios, crispy puffed rice balls.',
    shelfLife: '60 days in a cool, dry place',
    weightLabel: '4 pcs Pack',
    createdBy: 'seed',
  },
  {
    id: 'dry-fruits-chocolate',
    name: 'Dry Fruits Chocolate',
    slug: 'dry-fruits-chocolate',
    category: 'chocolate',
    shortNote: 'Assorted dark, milk & white chocolate discs loaded with premium dry fruits',
    description:
      'Rich dark, smooth milk, and creamy white chocolate discs handcrafted with a generous crown of premium dry fruits. Every bite-sized mendiant is topped with roasted almonds, green pistachios, halved hazelnuts, crunchy pumpkin seeds, chopped nuts, and delicate sugar pearls — a perfect treat for chocolate and dry fruit lovers, festive gifting, and everyday sweet cravings.',
    price: 249,
    stock: 30,
    status: 'published',
    badge: 'New',
    featured: true,
    bestseller: false,
    newArrival: true,
    images: [DRY_FRUITS_CHOCOLATE_IMAGE],
    options: [{ label: 'Assorted Box (200g)', priceDelta: 0, stock: 30 }],
    ingredients:
      'Dark chocolate, milk chocolate, white chocolate, almonds, pistachios, hazelnuts, cashews, pumpkin seeds, sugar pearl sprinkles.',
    shelfLife: '90 days in a cool, dry place',
    weightLabel: '200g',
    createdBy: 'seed',
  },
  {
    id: 'mini-chocolate-bites-200g',
    name: 'Mini Chocolate Bites',
    slug: 'mini-chocolate-bites-200g',
    category: 'chocolate',
    shortNote: '200g ribbon-tied jar of assorted white, milk & dark sculpted mini chocolates',
    description:
      'A gift-ready 200g clear jar tied with a satin brown ribbon and packed to the brim with bite-sized mini chocolates in three classic flavors — creamy white, silky milk, and rich dark chocolate. Hand-molded in charming heart, rose, ribbed square, and bonbon shapes, these smooth assorted bites are made for sharing, party tables, return gifts, and sweet late-night cravings.',
    price: 199,
    stock: 30,
    status: 'published',
    badge: 'New',
    featured: true,
    bestseller: false,
    newArrival: true,
    images: [MINI_CHOCOLATE_BITES_IMAGE],
    options: [{ label: '200g Gift Jar', priceDelta: 0, stock: 30 }],
    ingredients:
      'White chocolate, milk chocolate, dark chocolate, cocoa butter, milk solids, sugar, soy lecithin, natural vanilla.',
    shelfLife: '90 days in a cool, dry place',
    weightLabel: '200g',
    createdBy: 'seed',
  },
  {
    id: 'chocolate-decorate-bars',
    name: 'Chocolate Decorate Bars',
    slug: 'chocolate-decorate-bars',
    category: 'chocolate',
    shortNote: 'Premium homemade Dark, Milk & White bars topped with nuts, flowers & pearls',
    description:
      'Premium homemade chocolate bars decorated by hand and individually wrapped for gifting. Choose from rich Dark Chocolate Decorate (topped with almonds, cashews, pistachios, candied cherries, a sculpted pink flower, red heart, and rainbow sugar pearls), silky Milk Chocolate Decorate (with a chocolate flower, roasted nuts, pistachios, mini pink blossoms, and metallic pearls), or creamy White Chocolate Decorate (with a pink flower, almonds, cashews, crushed pistachios, mini hearts, and pearls).',
    price: 229,
    stock: 30,
    status: 'published',
    badge: 'New',
    featured: true,
    bestseller: false,
    newArrival: true,
    images: [CHOCOLATE_DECORATE_IMAGE],
    options: [
      { label: 'Dark Chocolate Decorate', priceDelta: 0, stock: 10 },
      { label: 'Milk Chocolate Decorate', priceDelta: 0, stock: 10 },
      { label: 'White Chocolate Decorate', priceDelta: 0, stock: 10 },
    ],
    ingredients:
      'Dark, milk & white chocolate, roasted almonds, cashews, pistachios, candied cherries, sculpted chocolate flowers, sugar pearls & sprinkles.',
    shelfLife: '60 days in a cool, dry place',
    weightLabel: '100g Bar',
    createdBy: 'seed',
  },
  {
    id: 'butterscotch-filling-chocolate-biscuit',
    name: 'Butterscotch Filling Chocolate Biscuit',
    slug: 'butterscotch-filling-chocolate-biscuit',
    category: 'chocolate',
    shortNote: 'Chocolate-coated crisp biscuits with gooey butterscotch filling & toffee crunch',
    description:
      'Crisp golden biscuits generously layered with rich, gooey butterscotch caramel filling and crunchy toffee bits, enrobed in a thick shell of smooth dark chocolate, and finished with golden butterscotch praline crumble. Every bite balances snap, crunch, and silky caramelized sweetness — ideal for chai time, dessert trays, and late-night chocolate cravings.',
    price: 169,
    stock: 30,
    status: 'published',
    badge: 'New',
    featured: true,
    bestseller: false,
    newArrival: true,
    images: [BUTTERSCOTCH_BISCUIT_IMAGE],
    options: [
      { label: 'Pack of 4 Biscuits', priceDelta: 0, stock: 20 },
      { label: 'Pack of 8 Biscuits', priceDelta: 150, stock: 10 },
    ],
    ingredients:
      'Dark chocolate coating, wheat biscuit base, butterscotch caramel filling, butterscotch chips, caramelized sugar toffee crunch, butter.',
    shelfLife: '45 days airtight in a cool, dry place',
    weightLabel: '4 pcs Pack',
    createdBy: 'seed',
  },
  {
    id: 'chocolate-sticks-mix-flavour',
    name: 'Chocolate Sticks (Mix Flavour)',
    slug: 'chocolate-sticks-mix-flavour',
    category: 'chocolate',
    shortNote:
      'Assorted 8-flavour pack: Tutti Fruiti, Oreo, Cherry, Paan, Biscoff, Pista, Rice Ball & Almond',
    description:
      'An indulgent mix-flavour collection of 8 individually wrapped homemade chocolate sticks made for sharing. Includes creamy white chocolate Tutti Fruiti, dark chocolate Oreo cookie crunch, white chocolate Cherry, dark chocolate aromatic Paan with pistachios, white chocolate caramelized Biscoff crumble, dark chocolate Pista, white chocolate Crunchy Rice Ball, and dark chocolate sliced Almond. A perfect treat for chocolate lovers, celebrations, and festive gifting.',
    price: 279,
    stock: 30,
    status: 'published',
    badge: 'New',
    featured: true,
    bestseller: false,
    newArrival: true,
    images: [CHOCOLATE_STICKS_MIX_IMAGE],
    options: [{ label: '8 pcs Mix Flavour Pack', priceDelta: 0, stock: 30 }],
    ingredients:
      'Dark & white chocolate, tutti frutti, Oreo cookie crumbs, candied cherry, paan flavor, Biscoff biscuit crumble, pistachios, crispy puffed rice balls, sliced almonds.',
    shelfLife: '60 days in a cool, dry place',
    weightLabel: '8 pcs Pack',
    createdBy: 'seed',
  },
  {
    id: 'peanut-butter-filling-dark-chocolate',
    name: 'Peanut Butter Filling Dark Chocolate',
    slug: 'peanut-butter-filling-dark-chocolate',
    category: 'chocolate',
    shortNote: 'Thick dark chocolate medallions filled with creamy peanut butter & roasted peanuts',
    description:
      'Rich, thick dark chocolate medallions crafted with a generous core of smooth, creamy roasted peanut butter and topped with crunchy crushed peanuts. Every snap reveals a luscious sweet-and-nutty contrast — handcrafted in small batches for peanut butter lovers, post-dinner bites, and effortless gifting.',
    price: 179,
    stock: 30,
    status: 'published',
    badge: 'New',
    featured: true,
    bestseller: false,
    newArrival: true,
    images: [PEANUT_BUTTER_DARK_CHOC_IMAGE],
    options: [
      { label: 'Pack of 4 Pieces', priceDelta: 0, stock: 20 },
      { label: 'Pack of 8 Pieces', priceDelta: 160, stock: 10 },
    ],
    ingredients:
      'Dark chocolate (cocoa mass, cocoa butter, sugar), roasted peanut butter, crushed roasted peanuts, sea salt.',
    shelfLife: '60 days airtight in a cool, dry place',
    weightLabel: '4 pcs Pack',
    createdBy: 'seed',
  },
  {
    id: 'blueberry-fruit-filling-white-chocolate',
    name: 'Blueberry Fruit Filling White Chocolate',
    slug: 'blueberry-fruit-filling-white-chocolate',
    category: 'chocolate',
    shortNote: 'Creamy white chocolate medallions filled with glossy blueberry fruit compote',
    description:
      'Silky, thick white chocolate medallions filled with a luscious ruby-purple blueberry fruit compote and topped with tangy dried blueberry morsels and fine berry crumble. Handcrafted in small batches, every bite balances smooth ivory sweetness with a bright burst of real berry richness.',
    price: 189,
    stock: 30,
    status: 'published',
    badge: 'New',
    featured: true,
    bestseller: false,
    newArrival: true,
    images: [BLUEBERRY_WHITE_CHOC_IMAGE],
    options: [
      { label: 'Pack of 4 Pieces', priceDelta: 0, stock: 20 },
      { label: 'Pack of 8 Pieces', priceDelta: 170, stock: 10 },
    ],
    ingredients:
      'White chocolate (cocoa butter, milk solids, sugar), blueberry fruit compote, dried blueberries, berry powder, natural vanilla.',
    shelfLife: '45 days airtight in a cool, dry place',
    weightLabel: '4 pcs Pack',
    createdBy: 'seed',
  },
  {
    id: 'oreo-biscuit-white-chocolate',
    name: 'Oreo Biscuit White Chocolate',
    slug: 'oreo-biscuit-white-chocolate',
    category: 'chocolate',
    shortNote: 'Whole Oreo sandwich cookies coated in creamy white chocolate with cookie crumble',
    description:
      'Whole chocolate cream-filled Oreo sandwich cookies completely encased in a thick, silky layer of creamy white chocolate and finished with chunky dark cocoa cookie crumble. Every bite delivers crisp cookie crunch, smooth vanilla cream, and rich white chocolate sweetness.',
    price: 169,
    stock: 30,
    status: 'published',
    badge: 'New',
    featured: true,
    bestseller: false,
    newArrival: true,
    images: [OREO_WHITE_CHOC_IMAGE],
    options: [
      { label: 'Pack of 4 Pieces', priceDelta: 0, stock: 20 },
      { label: 'Pack of 8 Pieces', priceDelta: 150, stock: 10 },
    ],
    ingredients:
      'White chocolate (cocoa butter, milk solids, sugar), Oreo chocolate sandwich cookies (cocoa biscuit, vanilla cream filling), crushed cookie crumble.',
    shelfLife: '45 days airtight in a cool, dry place',
    weightLabel: '4 pcs Pack',
    createdBy: 'seed',
  },
  {
    id: 'biscoff-filling-dark-chocolate',
    name: 'Biscoff Filling Dark Chocolate',
    slug: 'biscoff-filling-dark-chocolate',
    category: 'chocolate',
    shortNote: 'Rich dark chocolate medallions filled with spiced Biscoff cookie butter & crumble',
    description:
      'Decadent, thick dark chocolate medallions packed with silky caramelized Biscoff cookie-butter filling and crowned with crunchy golden spiced biscuit crumble. Handcrafted in small batches, every snap balances deep cocoa richness with warm cinnamon-caramel sweetness.',
    price: 199,
    stock: 30,
    status: 'published',
    badge: 'New',
    featured: true,
    bestseller: false,
    newArrival: true,
    images: [BISCOFF_DARK_CHOC_IMAGE],
    options: [
      { label: 'Pack of 4 Pieces', priceDelta: 0, stock: 20 },
      { label: 'Pack of 8 Pieces', priceDelta: 180, stock: 10 },
    ],
    ingredients:
      'Dark chocolate (cocoa mass, cocoa butter, sugar), Biscoff cookie butter spread, caramelized spiced Biscoff biscuit crumble.',
    shelfLife: '60 days airtight in a cool, dry place',
    weightLabel: '4 pcs Pack',
    createdBy: 'seed',
  },
  {
    id: 'bombay-chili-crunch-mix',
    name: 'Bombay Chili Crunch Mix',
    slug: 'bombay-chili-crunch-mix',
    category: 'namkeen',
    shortNote: 'Crispy sev, toasted cashews, peanuts & crisp curry leaves',
    description:
      'Zero soggy snacks allowed. Thin gram-flour sev tumbled with slow-roasted peanuts, whole cashews, crunchy chickpeas, toasted coconut chips, tempered curry leaves, and tangy black-salt spice dust.',
    price: 219,
    compareAtPrice: 259,
    stock: 64,
    status: 'published',
    badge: 'Bestseller',
    featured: true,
    bestseller: true,
    newArrival: false,
    images: [CATEGORY_IMAGES.namkeen, HERO_IMAGE],
    options: [
      { label: '250g Classic Tin', priceDelta: 0, stock: 40 },
      { label: '500g Sharing Jar', priceDelta: 170, stock: 24 },
    ],
    ingredients: 'Gram flour, cashews, peanuts, chickpeas, coconut chips, curry leaves, cold-pressed groundnut oil, spices.',
    shelfLife: '60 days sealed',
    weightLabel: '250g',
    createdBy: 'seed',
  },
  {
    id: 'peri-peri-cashew-sev',
    name: 'Peri-Peri Cashew & Boondi Crunch',
    slug: 'peri-peri-cashew-sev',
    category: 'namkeen',
    shortNote: 'Fiery smoky chili dust over golden boondi & crunchy nuts',
    description:
      'Late-night study fuel with a punch. Light crispy boondi meets roasted whole cashews dusted in house-blended African bird’s eye chili, garlic, paprika, and a squeeze of dried lime.',
    price: 279,
    stock: 28,
    status: 'published',
    badge: 'Spicy',
    featured: false,
    bestseller: false,
    newArrival: true,
    images: [CATEGORY_IMAGES.namkeen],
    options: [
      { label: '200g Mild Heat', priceDelta: 0, stock: 16 },
      { label: '200g Extra Spicy', priceDelta: 0, stock: 12 },
    ],
    ingredients: 'Cashews, gram flour boondi, paprika, chili flakes, garlic powder, dried lime, rock salt.',
    shelfLife: '60 days sealed',
    weightLabel: '200g',
    createdBy: 'seed',
  },
  {
    id: 'kesar-motichoor-ladoo',
    name: 'Kesar Motichoor Ladoo',
    slug: 'kesar-motichoor-ladoo',
    category: 'ladoo',
    shortNote: 'Melt-in-mouth pearl boondi soaked in Kashmiri saffron syrup',
    description:
      'Tiny golden gram-flour pearls fried in pure cow ghee, soaked lightly in saffron-cardamom syrup (never overly sweet), and hand-rolled with roasted melon seeds and crushed pistachios.',
    price: 449,
    compareAtPrice: 499,
    stock: 24,
    status: 'published',
    badge: 'Bestseller',
    featured: true,
    bestseller: true,
    newArrival: false,
    images: [CATEGORY_IMAGES.ladoo, HERO_IMAGE],
    options: [
      { label: 'Box of 6', priceDelta: 0, stock: 14 },
      { label: 'Box of 12', priceDelta: 380, stock: 10 },
    ],
    ingredients: 'Gram flour, pure cow ghee, raw cane sugar, Kashmiri saffron, pistachios, melon seeds, cardamom.',
    shelfLife: '10 days refrigerated',
    weightLabel: '300g',
    createdBy: 'seed',
  },
  {
    id: 'ghee-roasted-besan-ladoo',
    name: 'Ghee-Roasted Besan Ladoo',
    slug: 'ghee-roasted-besan-ladoo',
    category: 'ladoo',
    shortNote: 'Nutty coarse gram flour slowly toasted for 45 minutes',
    description:
      'Comfort in a bite. Coarse-milled chickpea flour roasted low and slow in small brass kadhais until deeply fragrant, then folded with golden jaggery-cane sugar blend, almonds, and warm cardamom.',
    price: 399,
    stock: 30,
    status: 'published',
    badge: 'Small Batch',
    featured: false,
    bestseller: false,
    newArrival: false,
    images: [CATEGORY_IMAGES.ladoo],
    options: [
      { label: 'Box of 6', priceDelta: 0, stock: 18 },
      { label: 'Box of 12', priceDelta: 340, stock: 12 },
    ],
    ingredients: 'Coarse besan, pure ghee, raw sugar, almonds, pistachios, green cardamom.',
    shelfLife: '21 days airtight',
    weightLabel: '300g',
    createdBy: 'seed',
  },
  {
    id: 'silver-leaf-kaju-katli',
    name: 'Silver-Leaf Kaju Katli',
    slug: 'silver-leaf-kaju-katli',
    category: 'sweets',
    shortNote: 'Silky Goan cashew fudge with reduced sugar & pure chandi vark',
    description:
      'Our cleanest classic: single-origin Goan W240 cashews stone-ground with rose water and 25% less sugar than traditional halwai recipes, sliced into crisp diamond pieces.',
    price: 599,
    compareAtPrice: 660,
    stock: 20,
    status: 'published',
    badge: 'Bestseller',
    featured: true,
    bestseller: true,
    newArrival: false,
    images: [CATEGORY_IMAGES.sweets, HERO_IMAGE],
    options: [
      { label: '250g Box', priceDelta: 0, stock: 12 },
      { label: '500g Box', priceDelta: 520, stock: 8 },
    ],
    ingredients: 'Goan W240 cashews, cane sugar, rose water, cardamom.',
    shelfLife: '14 days cool & dry',
    weightLabel: '250g',
    createdBy: 'seed',
  },
  {
    id: 'rose-pista-barfi-trio',
    name: 'Rose, Pista & Kesar Mithai Flight',
    slug: 'rose-pista-barfi-trio',
    category: 'sweets',
    shortNote: 'Assorted tasting slab of coconut barfi, pista roll & milk peda',
    description:
      'Can’t pick just one flavor? This colorful tasting box pairs pink rose-coconut barfi, rich roasted pistachio rolls, saffron milk peda, and classic kaju katli for instant table appeal.',
    price: 489,
    stock: 18,
    status: 'published',
    badge: 'New',
    featured: false,
    bestseller: false,
    newArrival: true,
    images: [CATEGORY_IMAGES.sweets, CATEGORY_IMAGES['gift-boxes']],
    options: [
      { label: '12 Pieces', priceDelta: 0, stock: 11 },
      { label: '24 Pieces', priceDelta: 430, stock: 7 },
    ],
    ingredients: 'Milk solids, cashews, pistachios, desiccated coconut, rose petals, saffron, cardamom.',
    shelfLife: '10 days refrigerated',
    weightLabel: '360g',
    createdBy: 'seed',
  },
  {
    id: 'house-party-gift-box',
    name: 'The House Party Gift Box',
    slug: 'house-party-gift-box',
    category: 'gift-boxes',
    shortNote: 'Four compartments: dark chocolate, ladoo, kaju katli & spiced cashews',
    description:
      'Built to steal the spotlight on every coffee table. A rigid marigold-and-cocoa keepsake box packed with pistachio dark chocolate squares, saffron motichoor ladoos, kaju katli, and chili-roasted cashews.',
    price: 1199,
    compareAtPrice: 1399,
    stock: 15,
    status: 'published',
    badge: 'Popular Gift',
    featured: true,
    bestseller: true,
    newArrival: false,
    images: [CATEGORY_IMAGES['gift-boxes'], HERO_IMAGE],
    options: [
      { label: 'Standard (650g)', priceDelta: 0, stock: 10 },
      { label: 'Grand Box (1.1kg)', priceDelta: 650, stock: 5 },
    ],
    ingredients: 'Assorted chocolate, ladoo, kaju katli, spiced cashews. Contains tree nuts and milk.',
    shelfLife: '14 days (refrigerate ladoo)',
    weightLabel: '650g',
    createdBy: 'seed',
  },
  {
    id: 'weekend-binge-assortment',
    name: 'Weekend Binge Mini Box',
    slug: 'weekend-binge-assortment',
    category: 'gift-boxes',
    shortNote: 'Sweet + salty combo for movie nights and care packages',
    description:
      'One box, zero mood swings. Combines our Bombay Chili Crunch Mix, two Rose Pistachio chocolate chunks, and four ghee-roasted besan ladoos in a vibrant mailer box.',
    price: 749,
    stock: 22,
    status: 'published',
    badge: 'New',
    featured: false,
    bestseller: false,
    newArrival: true,
    images: [CATEGORY_IMAGES['gift-boxes'], CATEGORY_IMAGES.namkeen],
    options: [
      { label: 'Classic Mix', priceDelta: 0, stock: 15 },
      { label: 'Extra Chocolate', priceDelta: 120, stock: 7 },
    ],
    ingredients: 'Contains wheat-free gram flour snacks, dark chocolate, pure ghee, cashews, peanuts, pistachios.',
    shelfLife: '21 days airtight',
    weightLabel: '480g',
    createdBy: 'seed',
  },
];

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);
}

export function escapeHtml(str: string | undefined | null): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
