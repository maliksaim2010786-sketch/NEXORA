import type {
  CategoryId,
  CategoryItem,
  CollectionItem,
  Product,
  ProductColor,
  PromoOffer,
  Review,
  SiteSettings,
} from '../types';

const IMG = {
  hero: '/src/assets/images/hero_nexora_campaign_1796214394130.jpg',
  shirt: '/src/assets/images/product_tailored_shirt_1796215218471.jpg',
  knit: '/src/assets/images/product_cashmere_knitwear_1796215219000.jpg',
  leatherJacket: '/src/assets/images/product_leather_jacket_1796215218925.jpg',
  woolCoat: '/src/assets/images/product_atelier_coat_1796214394353.jpg',
  sneakers: '/src/assets/images/product_sneakers_studio_1796215219065.jpg',
  boots: '/src/assets/images/product_chelsea_boots_1796215218666.jpg',
  loafers: '/src/assets/images/product_suede_loafers_1796215746851.jpg',
  chronoWatch: '/src/assets/images/product_luxury_watch_1796214395493.jpg',
  dressWatch: '/src/assets/images/product_dress_watch_1796215747106.jpg',
  toteBag: '/src/assets/images/product_leather_tote_1796214395979.jpg',
  backpack: '/src/assets/images/product_leather_backpack_1796215746449.jpg',
  eyewear: '/src/assets/images/product_titanium_eyewear_1796215220448.jpg',
  beltWallet: '/src/assets/images/product_leather_accessories_1796215747113.jpg',
  elixir: '/src/assets/images/product_botanical_elixir_1796214396778.jpg',
  perfume: '/src/assets/images/product_luxury_perfume_1796215746789.jpg',
  headphones: '/src/assets/images/product_acoustic_headphones_1796214395976.jpg',
  lamp: '/src/assets/images/product_travertine_lamp_1796215745264.jpg',
} as const;

export const SEED_SITE_SETTINGS: SiteSettings = {
  brandName: 'NEXORA',
  tagline: 'SHOP BEYOND ORDINARY.',
  introEnabled: true,
  heroHeading: 'DISCOVER YOUR NEXT FAVORITE.',
  heroDescription:
    'Explore 180+ thoughtfully curated pieces across apparel, jackets, footwear, timepieces, and contemporary living essentials.',
  heroImageUrl: IMG.hero,
  heroPrimaryCta: 'EXPLORE COLLECTION',
  heroSecondaryCta: 'SHOP NOW',
  promoBannerText:
    'Complimentary Express Courier across Pakistan on orders above PKR 25,000 · Code NEXORA10 for 10% off',
  promoBannerActive: true,
  categoriesKicker: 'Departments',
  categoriesHeading: 'CURATED FOR YOUR LIFESTYLE.',
  featuredKicker: 'Curated Catalog · Featured Edit',
  featuredHeading: "EXPLORE WHAT'S TRENDING.",
  editorialKicker: 'Seasonal Direction',
  editorialHeading: 'NEW SEASON. NEW POSSIBILITIES.',
  editorialDescription:
    'Each release pairs architectural silhouettes with lasting natural materials across apparel, outerwear, and everyday accessories.',
  philosophyKicker: 'Philosophy',
  philosophyHeading: "MORE THAN SHOPPING. IT'S AN EXPERIENCE.",
  philosophyImageUrl: IMG.toteBag,
  reviewsKicker: 'Client Perspectives',
  reviewsHeading: 'THE ART OF BETTER SHOPPING.',
  newsletterKicker: 'Private Dispatch',
  newsletterHeading: "STAY AHEAD OF WHAT'S NEXT.",
  newsletterDescription:
    'Receive early invitations to limited seasonal drops, studio restocks, and private client privileges.',
  aboutHeroKicker: 'About NEXORA',
  aboutHeroHeading: "MORE THAN SHOPPING. IT'S AN EXPERIENCE.",
  aboutIntroText:
    'Founded with a conviction that everyday objects deserve museum-level restraint, NEXORA brings together architectural tailoring, mechanical horology, precision acoustics, and tactile living goods.',
  aboutImageUrl: IMG.hero,
  aboutMissionTitle: '01. Our Mission',
  aboutMissionText:
    'To eliminate visual noise from modern commerce by curating fewer, better-engineered pieces crafted from honest materials—titanium, virgin wool, full-grain calfskin, and cold-pressed botanicals.',
  aboutVisionTitle: '02. Our Vision',
  aboutVisionText:
    'To set a new benchmark for contemporary digital retail in Pakistan and internationally, where editorial storytelling meets reliable, transparent service.',
  aboutQualityTitle: '03. Quality Commitment',
  aboutQualityText:
    'Every release undergoes studio inspection before dispatch, backed by white-glove packaging, responsive client support, and verified fulfillment tracking.',
  aboutCtaHeading: 'Shop Beyond Ordinary.',
  footerBio:
    'A contemporary luxury department curated around precision craftsmanship, timeless silhouettes, and intentional everyday objects.',
  conciergeEmail: 'concierge@nexora.pk',
  studioLocations: 'Lahore Studio · Gulberg III · Karachi Clifton Block 4',
  freeShippingThreshold: 25000,
  standardShippingFee: 450,
  expressShippingFee: 1200,
  bankAccountDetails:
    'Meezan Bank Limited · Title: NEXORA RETAIL STUDIO · IBAN: PK42MEZN0002810104928172',
};

export const SEED_CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-clothing',
    slug: 'clothing',
    name: 'Clothing',
    headline: 'READY-TO-WEAR CLOTHING.',
    subtitle: 'Tailored shirts, cashmere knits, hoodies & trousers',
    description:
      'Architectural silhouettes cut from Japanese cotton poplin, heavyweight Italian merino, and double-faced wool.',
    imageUrl: IMG.shirt,
    featured: true,
  },
  {
    id: 'cat-jackets',
    slug: 'jackets',
    name: 'Jackets',
    headline: 'OUTERWEAR & JACKETS.',
    subtitle: 'Leather flight jackets, wool coats & trenches',
    description:
      'Structured outerwear built to define your silhouette across seasons—from lambskin moto jackets to tailored double-breasted coats.',
    imageUrl: IMG.leatherJacket,
    featured: true,
  },
  {
    id: 'cat-shoes',
    slug: 'shoes',
    name: 'Shoes',
    headline: 'NEXORA FOOTWEAR.',
    subtitle: 'Calfskin sneakers, Chelsea boots & suede loafers',
    description:
      'Hand-lasted Italian calfskin sneakers, Goodyear-welted Chelsea boots, and tobacco suede loafers built on natural leather and Vibram soles.',
    imageUrl: IMG.sneakers,
    featured: true,
  },
  {
    id: 'cat-watches',
    slug: 'watches',
    name: 'Watches',
    headline: 'PRECISION HOROLOGY.',
    subtitle: 'Titanium chronographs & mechanical dress watches',
    description:
      'Swiss-regulated chronographs and ultra-thin dress references housed in Grade-5 titanium, rose gold, and domed sapphire crystal.',
    imageUrl: IMG.chronoWatch,
    featured: true,
  },
  {
    id: 'cat-bags',
    slug: 'bags',
    name: 'Bags',
    headline: 'LEATHER GOODS & BAGS.',
    subtitle: 'Weekenders, minimalist backpacks & work totes',
    description:
      'Full-grain calfskin weekenders, architectural commuter backpacks, and structured travel duffels finished with brushed brass.',
    imageUrl: IMG.toteBag,
    featured: true,
  },
  {
    id: 'cat-accessories',
    slug: 'accessories',
    name: 'Accessories',
    headline: 'WEARABLE ACCESSORIES.',
    subtitle: 'Titanium eyewear, leather belts & cardholders',
    description:
      'Featherweight Japanese beta-titanium sunglasses, solid-brass dress belts, and stitched full-grain small leather goods.',
    imageUrl: IMG.eyewear,
    featured: true,
  },
  {
    id: 'cat-beauty',
    slug: 'beauty',
    name: 'Beauty',
    headline: 'APOTHECARY & FRAGRANCE.',
    subtitle: 'Eau de parfum, cellular elixirs & grooming',
    description:
      'Small-batch smoked glass eau de parfum extracts and cold-pressed botanical skincare formulations.',
    imageUrl: IMG.perfume,
    featured: true,
  },
  {
    id: 'cat-electronics',
    slug: 'electronics',
    name: 'Electronics',
    headline: 'ACOUSTIC HARDWARE.',
    subtitle: 'CNC-milled headphones & minimalist audio',
    description:
      'Reference-grade wireless headphones and precision desktop electronics machined from anodized aluminum.',
    imageUrl: IMG.headphones,
    featured: true,
  },
  {
    id: 'cat-home',
    slug: 'home-living',
    name: 'Home & Living',
    headline: 'OBJECTS FOR LIVING.',
    subtitle: 'Travertine lamps, vessels & architectural objects',
    description:
      'Turned raw travertine table lamps, brushed brass lighting, and tactile ceramic vessels for modern interiors.',
    imageUrl: IMG.lamp,
    featured: true,
  },
];

export const SEED_COLLECTIONS: CollectionItem[] = [
  {
    id: 'col-monolith',
    title: 'Monolith 01',
    subtitle: 'Autumn / Winter Apparel & Footwear Edit',
    description:
      'Brushed metals, double-faced cashmere knitwear, full-grain leather outerwear, and sculpted Italian footwear.',
    imageUrl: IMG.leatherJacket,
    accentNote: 'Limited Run · Apparel & Shoes',
  },
  {
    id: 'col-sonics',
    title: 'Pure Acoustics',
    subtitle: 'Precision Sound & Carry',
    description:
      'CNC-milled aluminum acoustics paired with full-grain travel leather built for transcontinental calm.',
    imageUrl: IMG.headphones,
    accentNote: 'Signature Series',
  },
  {
    id: 'col-atelier',
    title: 'Atelier Objects',
    subtitle: 'Horology, Eyewear & Ritual Care',
    description:
      'Mechanical chronographs, Japanese titanium eyewear, and smoked-glass parfum extracts.',
    imageUrl: IMG.dressWatch,
    accentNote: 'Curated Selection',
  },
];

export const SEED_PROMOS: PromoOffer[] = [
  {
    id: 'promo-1',
    code: 'NEXORA10',
    title: 'Welcome Privilege — 10% Off Orders Above PKR 15,000',
    discountPercent: 10,
    minOrderAmount: 15000,
    active: true,
  },
  {
    id: 'promo-2',
    code: 'BEYOND15',
    title: 'Private Archive — 15% Off Orders Above PKR 45,000',
    discountPercent: 15,
    minOrderAmount: 45000,
    active: true,
  },
];

interface Blueprint {
  id?: string;
  name: string;
  brand: string;
  subCategory: string;
  price: number;
  originalPrice?: number;
  discountLabel?: string;
  imageUrl: string;
  gallery?: string[];
  colors: ProductColor[];
  sizes?: string[];
  description: string;
  details: string[];
  collectionId?: string;
  isNewArrival?: boolean;
  isFeatured?: boolean;
}

function buildDepartmentProducts(
  category: CategoryId,
  skuPrefix: string,
  items: Blueprint[],
  dayOffsetBase: number
): Product[] {
  return items.map((item, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const createdDate = new Date(
      Date.UTC(2026, 10, Math.max(1, 30 - ((dayOffsetBase + idx) % 28)), 10, 0, 0)
    ).toISOString();

    return {
      id: item.id || `prod-${skuPrefix.toLowerCase()}-${num}`,
      sku: `NX-${skuPrefix}-${100 + idx + 1}`,
      name: item.name,
      brand: item.brand,
      category,
      subCategory: item.subCategory,
      collectionId: item.collectionId,
      price: item.price,
      originalPrice: item.originalPrice,
      discountLabel: item.discountLabel,
      description: item.description,
      details: item.details,
      imageUrl: item.imageUrl,
      gallery: item.gallery || [item.imageUrl],
      colors: item.colors,
      sizes: item.sizes,
      stock: 10 + ((idx * 3) % 24),
      isNewArrival: item.isNewArrival ?? idx < 8,
      isFeatured: item.isFeatured ?? idx === 0,
      isDemoCatalog: true,
      createdAt: createdDate,
    };
  });
}

const CLOTHING_COLORS: ProductColor[] = [
  { name: 'Chalk Ivory', hex: '#F3EFE6' },
  { name: 'Obsidian', hex: '#141414' },
  { name: 'Heather Oatmeal', hex: '#CFC8BC' },
];
const DARK_COLORS: ProductColor[] = [
  { name: 'Matte Noir', hex: '#141414' },
  { name: 'Charcoal', hex: '#343638' },
  { name: 'Warm Stone', hex: '#C8C2B8' },
];
const LEATHER_COLORS: ProductColor[] = [
  { name: 'Deep Espresso', hex: '#3B2820' },
  { name: 'Jet Black', hex: '#141414' },
];

// ---------------------------------------------------------------------------
// 1. CLOTHING (24 items)
// ---------------------------------------------------------------------------
const CLOTHING_SPECS: Blueprint[] = [
  {
    id: 'prod-cloth-01',
    name: 'Kyoto Japanese Poplin Overshirt',
    brand: 'NEXORA ATELIER',
    subCategory: 'Shirts & Overshirts',
    price: 16500,
    originalPrice: 19500,
    discountLabel: 'Save 15%',
    imageUrl: IMG.shirt,
    gallery: [IMG.shirt, IMG.knit],
    colors: CLOTHING_COLORS,
    sizes: ['S', 'M', 'L', 'XL'],
    collectionId: 'col-monolith',
    isFeatured: true,
    description:
      'Relaxed architectural overshirt cut from crisp 210gsm Japanese cotton poplin with concealed mother-of-pearl placket.',
    details: ['100% organic Japanese cotton', 'Concealed placket', 'French seam construction'],
  },
  {
    id: 'prod-cloth-02',
    name: 'Sienna Ribbed Cashmere Crewneck',
    brand: 'NEXORA ATELIER',
    subCategory: 'Knitwear & Hoodies',
    price: 24500,
    imageUrl: IMG.knit,
    colors: CLOTHING_COLORS,
    sizes: ['S', 'M', 'L', 'XL'],
    collectionId: 'col-monolith',
    isFeatured: true,
    description:
      '7-gauge fisherman-ribbed crewneck knitted from Grade-A Inner Mongolian cashmere for lofty warmth without bulk.',
    details: ['100% Grade-A two-ply cashmere', 'Saddle-shoulder tailoring', 'Tubular rib cuffs'],
  },
  {
    id: 'prod-cloth-03',
    name: 'Milano Double-Pleat Wool Trousers',
    brand: 'NEXORA ATELIER',
    subCategory: 'Trousers & Denim',
    price: 18900,
    imageUrl: IMG.knit,
    colors: DARK_COLORS,
    sizes: ['30', '32', '34', '36'],
    collectionId: 'col-monolith',
    description:
      'High-rise double-pleated tailored trousers in breathable Super 120s flannel with extended waist tab.',
    details: ['100% Virgin Flannel Wool', 'Side-tab waist adjusters', 'Silk-lined knee'],
  },
  {
    id: 'prod-cloth-04',
    name: 'Heavyweight 480gsm Studio Hoodie',
    brand: 'NEXORA ESSENTIALS',
    subCategory: 'Knitwear & Hoodies',
    price: 13800,
    originalPrice: 15800,
    discountLabel: 'New Drop',
    imageUrl: IMG.shirt,
    colors: CLOTHING_COLORS,
    sizes: ['S', 'M', 'L', 'XL'],
    collectionId: 'col-monolith',
    description:
      'Boxy drop-shoulder hoodie crafted from loopback organic French terry with structured double-layer hood.',
    details: ['480gsm combed organic cotton', 'Garment-dyed finish', 'Flatlock reinforced seams'],
  },
  ...[
    ['Osaka Selvedge Twill Overshirt', 'Shirts & Overshirts', 15200, IMG.shirt, ['S', 'M', 'L', 'XL']],
    ['Verona Fine-Gauge Merino Polo', 'Shirts & Overshirts', 14200, IMG.knit, ['S', 'M', 'L', 'XL']],
    ['Como Silk-Blend Camp Shirt', 'Shirts & Overshirts', 17500, IMG.shirt, ['S', 'M', 'L', 'XL']],
    ['Brera Crisp Oxford Dress Shirt', 'Shirts & Overshirts', 12900, IMG.shirt, ['S', 'M', 'L', 'XL']],
    ['Giza 87 Heavyweight Jersey Tee', 'Shirts & Overshirts', 6800, IMG.shirt, ['S', 'M', 'L', 'XL']],
    ['Alps Waffle-Knit Thermal Henley', 'Shirts & Overshirts', 9600, IMG.knit, ['S', 'M', 'L', 'XL']],
    ['Nordic Boiled Wool Zip Cardigan', 'Knitwear & Hoodies', 22400, IMG.knit, ['S', 'M', 'L', 'XL']],
    ['Atelier Mockneck Merino Sweater', 'Knitwear & Hoodies', 19200, IMG.knit, ['S', 'M', 'L', 'XL']],
    ['Monolith Boucle Textured Pullover', 'Knitwear & Hoodies', 21000, IMG.knit, ['S', 'M', 'L', 'XL']],
    ['Studio Half-Zip French Terry Sweat', 'Knitwear & Hoodies', 14500, IMG.shirt, ['S', 'M', 'L', 'XL']],
    ['Cashmere-Silk Turtleneck Knit', 'Knitwear & Hoodies', 26500, IMG.knit, ['S', 'M', 'L', 'XL']],
    ['Soho Wide-Leg Linen Resort Pant', 'Trousers & Denim', 15400, IMG.shirt, ['30', '32', '34', '36']],
    ['Kuro Raw Japanese Selvedge Denim', 'Trousers & Denim', 19800, IMG.knit, ['30', '32', '34', '36']],
    ['Architectural Gurkha Cotton Chino', 'Trousers & Denim', 14800, IMG.knit, ['30', '32', '34', '36']],
    ['Sartorial Drawstring Travel Trouser', 'Trousers & Denim', 16200, IMG.knit, ['30', '32', '34', '36']],
    ['Tapered Gabardine Cargo Pant', 'Trousers & Denim', 17400, IMG.shirt, ['30', '32', '34', '36']],
    ['Unstructured Single-Breasted Blazer', 'Tailored Suits', 34000, IMG.shirt, ['S', 'M', 'L', 'XL']],
    ['Milanese Linen-Wool Two-Piece Suit', 'Tailored Suits', 52000, IMG.knit, ['S', 'M', 'L', 'XL']],
    ['Satin-Trimmed Evening Tuxedo Shirt', 'Tailored Suits', 16900, IMG.shirt, ['S', 'M', 'L', 'XL']],
    ['Double-Faced Wool Tailored Vest', 'Tailored Suits', 18500, IMG.knit, ['S', 'M', 'L', 'XL']],
  ].map(([name, subCategory, price, imageUrl, sizes]) => ({
    name: name as string,
    brand: 'NEXORA ATELIER',
    subCategory: subCategory as string,
    price: price as number,
    imageUrl: imageUrl as string,
    colors: DARK_COLORS,
    sizes: sizes as string[],
    collectionId: 'col-monolith',
    description: `${name} crafted with architectural drape, precision topstitching, and breathable natural fibers for refined everyday wear.`,
    details: ['Natural luxury fiber weave', 'Precision studio tailoring', 'Reinforced interior seams'],
  })),
];

// ---------------------------------------------------------------------------
// 2. JACKETS (20 items)
// ---------------------------------------------------------------------------
const JACKETS_SPECS: Blueprint[] = [
  {
    id: 'prod-jkt-01',
    name: 'Noir Lambskin Flight Jacket',
    brand: 'NEXORA OUTERWEAR',
    subCategory: 'Leather Jackets',
    price: 58500,
    originalPrice: 66000,
    discountLabel: 'Limited Run',
    imageUrl: IMG.leatherJacket,
    gallery: [IMG.leatherJacket, IMG.woolCoat],
    colors: LEATHER_COLORS,
    sizes: ['S', 'M', 'L', 'XL'],
    collectionId: 'col-monolith',
    isFeatured: true,
    description:
      'Supple drum-dyed full-grain lambskin blouson featuring brushed gunmetal two-way zipper and quilted cupro lining.',
    details: ['100% Italian lambskin leather', 'Brushed gunmetal Riri zip', 'Merino ribbed cuffs'],
  },
  {
    id: 'prod-coat-01',
    name: 'Vesper Double-Breasted Wool Coat',
    brand: 'NEXORA ATELIER',
    subCategory: 'Wool Coats',
    price: 44000,
    originalPrice: 52000,
    discountLabel: 'Seasonal Edit',
    imageUrl: IMG.woolCoat,
    colors: DARK_COLORS,
    sizes: ['S', 'M', 'L', 'XL'],
    collectionId: 'col-monolith',
    isFeatured: true,
    description:
      'Tailored from 780gsm Italian virgin wool and cashmere blend with sharp peak lapels and horn buttons.',
    details: ['85% Virgin Wool, 15% Cashmere', 'Hand-finished felled seams', 'Horn button closure'],
  },
  {
    id: 'prod-jkt-03',
    name: 'Apex Weatherproof Technical Trench',
    brand: 'NEXORA OUTERWEAR',
    subCategory: 'Bombers & Trenches',
    price: 36500,
    imageUrl: IMG.woolCoat,
    colors: DARK_COLORS,
    sizes: ['S', 'M', 'L', 'XL'],
    collectionId: 'col-monolith',
    description:
      '3-layer seam-sealed Japanese bonded cotton trench engineered for wind and rain protection.',
    details: ['Waterproof 3-layer Japanese twill', 'Welded seams', 'Articulated raglan sleeves'],
  },
  ...[
    ['Bergamo Calfskin Cafe Racer', 'Leather Jackets', 61000, IMG.leatherJacket],
    ['Tuscany Suede Trucker Jacket', 'Leather Jackets', 54000, IMG.leatherJacket],
    ['Obsidian Asymmetric Moto Jacket', 'Leather Jackets', 64500, IMG.leatherJacket],
    ['Vintage Grain Shearling Collar Blouson', 'Leather Jackets', 69000, IMG.leatherJacket],
    ['Minimalist Napa Leather Shirt Jacket', 'Leather Jackets', 49500, IMG.leatherJacket],
    ['Savile Single-Breasted Cashmere Coat', 'Wool Coats', 49000, IMG.woolCoat],
    ['Belted Alpaca Wrap Overcoat', 'Wool Coats', 46500, IMG.woolCoat],
    ['Herringbone Virgin Wool Pea Coat', 'Wool Coats', 39500, IMG.woolCoat],
    ['Oslo Hooded Melton Car Coat', 'Wool Coats', 41000, IMG.woolCoat],
    ['Double-Faced Wool Balmacaan Coat', 'Wool Coats', 47500, IMG.woolCoat],
    ['Stealth Matte Nylon MA-1 Bomber', 'Bombers & Trenches', 28500, IMG.leatherJacket],
    ['Goose-Down Architectural Puffer', 'Bombers & Trenches', 38500, IMG.leatherJacket],
    ['Waxed Cotton Field Chore Jacket', 'Bombers & Trenches', 26500, IMG.leatherJacket],
    ['Ventile Storm Parka Shell', 'Bombers & Trenches', 34500, IMG.woolCoat],
    ['Ultralight Ripstop Travel Windbreaker', 'Bombers & Trenches', 21500, IMG.leatherJacket],
    ['Quilted Ripstop Liner Jacket', 'Bombers & Trenches', 23800, IMG.leatherJacket],
    ['Cropped Wool Harrington Jacket', 'Bombers & Trenches', 31500, IMG.woolCoat],
  ].map(([name, subCategory, price, imageUrl]) => ({
    name: name as string,
    brand: 'NEXORA OUTERWEAR',
    subCategory: subCategory as string,
    price: price as number,
    imageUrl: imageUrl as string,
    colors: DARK_COLORS,
    sizes: ['S', 'M', 'L', 'XL'],
    collectionId: 'col-monolith',
    description: `${name} engineered for weather protection and structured architectural proportions.`,
    details: ['Cupro Bemberg breathable lining', 'Custom matte hardware', 'Interior secure pockets'],
  })),
];

// ---------------------------------------------------------------------------
// 3. SHOES (24 items)
// ---------------------------------------------------------------------------
const SHOES_SPECS: Blueprint[] = [
  {
    id: 'prod-shoe-02',
    name: 'Cortina Italian Calfskin Sneaker',
    brand: 'NEXORA FOOTWEAR',
    subCategory: 'Sneakers',
    price: 28500,
    originalPrice: 33000,
    discountLabel: 'Save 14%',
    imageUrl: IMG.sneakers,
    gallery: [IMG.sneakers, IMG.boots],
    colors: CLOTHING_COLORS,
    sizes: ['40', '41', '42', '43', '44', '45'],
    collectionId: 'col-monolith',
    isFeatured: true,
    description:
      'Hand-stitched Italian full-grain calfskin sneaker with tonal suede heel counter and sidewall-stitched Margom cup sole.',
    details: ['Italian full-grain calfskin', 'Margom stitched cup sole', 'Leather footbed'],
  },
  {
    id: 'prod-shoe-03',
    name: 'Savile Goodyear Chelsea Boot',
    brand: 'NEXORA FOOTWEAR',
    subCategory: 'Boots',
    price: 34500,
    imageUrl: IMG.boots,
    colors: LEATHER_COLORS,
    sizes: ['40', '41', '42', '43', '44'],
    collectionId: 'col-monolith',
    isFeatured: true,
    description:
      'Whole-cut espresso box-calf Chelsea boot constructed on a 360-degree Goodyear storm welt with stacked leather heel.',
    details: ['French box-calf leather', '360° Goodyear storm welt', 'Resoleable outsole'],
  },
  {
    id: 'prod-shoe-04',
    name: 'Veneto Unlined Suede Loafer',
    brand: 'NEXORA FOOTWEAR',
    subCategory: 'Loafers & Dress',
    price: 29800,
    imageUrl: IMG.loafers,
    colors: LEATHER_COLORS,
    sizes: ['40', '41', '42', '43', '44'],
    collectionId: 'col-atelier',
    description:
      'Blake-stitched penny loafer crafted from water-repellent Repello calf suede with flexible oak-bark leather sole.',
    details: ['Repello water-repellent suede', 'Hand-sewn apron toe', 'Single oak-bark sole'],
  },
  {
    id: 'prod-shoe-01',
    name: 'Strata Sculpted Vibram Runner',
    brand: 'NEXORA FOOTWEAR',
    subCategory: 'Sneakers',
    price: 26500,
    originalPrice: 31000,
    discountLabel: 'Save 15%',
    imageUrl: IMG.sneakers,
    colors: DARK_COLORS,
    sizes: ['40', '41', '42', '43', '44'],
    collectionId: 'col-monolith',
    description:
      'Minimalist low-top runner crafted in nappa leather over a custom architectural Vibram micro-lug sole.',
    details: ['Full-grain Nappa upper', 'Vibram micro-lug outsole', 'Vegetable-tanned insole'],
  },
  ...[
    ['Monza Perforated Nappa Court Sneaker', 'Sneakers', 27400, IMG.sneakers],
    ['Tonal Suede & Nylon Retro Trainer', 'Sneakers', 25200, IMG.sneakers],
    ['Obsidian Triple-Black Leather Low-Top', 'Sneakers', 29000, IMG.sneakers],
    ['Lugano High-Top Calfskin Basketball', 'Sneakers', 32500, IMG.sneakers],
    ['Aero Knit & Leather Slip-On Runner', 'Sneakers', 24800, IMG.sneakers],
    ['Studio Gum-Sole Minimalist Sneaker', 'Sneakers', 26900, IMG.sneakers],
    ['Zurich Pebbled Grain Combat Boot', 'Boots', 36800, IMG.boots],
    ['Suede Vibram Lug-Sole Chelsea', 'Boots', 33900, IMG.boots],
    ['Alpine Shearling-Lined Hiker Boot', 'Boots', 39500, IMG.boots],
    ['Cap-Toe Calfskin Balmoral Dress Boot', 'Boots', 37500, IMG.boots],
    ['Minimalist Side-Zip Ankle Boot', 'Boots', 35200, IMG.boots],
    ['Chukka Crepe-Sole Suede Desert Boot', 'Boots', 28900, IMG.boots],
    ['Firenze Box-Calf Horsebit Loafer', 'Loafers & Dress', 31500, IMG.loafers],
    ['Siena Tassel Calfskin Loafer', 'Loafers & Dress', 30500, IMG.loafers],
    ['Whole-Cut Obsidian Oxford Dress Shoe', 'Loafers & Dress', 36000, IMG.boots],
    ['Pebbled Grain Storm-Welt Derby', 'Loafers & Dress', 33500, IMG.boots],
    ['Belgian Soft-Heel Travel Loafer', 'Loafers & Dress', 27900, IMG.loafers],
    ['Double Monk-Strap Espresso Calf', 'Loafers & Dress', 35800, IMG.loafers],
    ['Minimalist Leather Resort Mule', 'Loafers & Dress', 22500, IMG.loafers],
    ['Hand-Burnished Brogue Wingtip', 'Loafers & Dress', 34200, IMG.boots],
  ].map(([name, subCategory, price, imageUrl]) => ({
    name: name as string,
    brand: 'NEXORA FOOTWEAR',
    subCategory: subCategory as string,
    price: price as number,
    imageUrl: imageUrl as string,
    colors: LEATHER_COLORS,
    sizes: ['40', '41', '42', '43', '44'],
    collectionId: 'col-monolith',
    description: `${name} hand-lasted from European calfskin and suede with anatomical arch support.`,
    details: ['Full calfskin interior lining', 'Cushioned anatomical footbed', 'Includes organic cotton dust bags'],
  })),
];

// ---------------------------------------------------------------------------
// 4. WATCHES (18 items)
// ---------------------------------------------------------------------------
const WATCHES_SPECS: Blueprint[] = [
  {
    id: 'prod-chrono-01',
    name: 'Aethelgard Titanium Chronograph',
    brand: 'NEXORA HOROLOGY',
    subCategory: 'Chronographs',
    price: 68500,
    originalPrice: 76000,
    discountLabel: 'Save 10%',
    imageUrl: IMG.chronoWatch,
    gallery: [IMG.chronoWatch, IMG.dressWatch],
    colors: DARK_COLORS,
    sizes: ['40mm'],
    collectionId: 'col-atelier',
    isFeatured: true,
    description:
      'Grade-5 brushed titanium case housing a precision sapphire-crystal chronograph movement with warm champagne-gold indices.',
    details: ['40mm Grade-5 titanium', 'Domed sapphire crystal', '10 ATM water resistance'],
  },
  {
    id: 'prod-watch-02',
    name: 'Geneva Ultra-Thin Rose Dress Watch',
    brand: 'NEXORA HOROLOGY',
    subCategory: 'Dress Watches',
    price: 74000,
    imageUrl: IMG.dressWatch,
    colors: LEATHER_COLORS,
    sizes: ['38mm'],
    collectionId: 'col-atelier',
    isFeatured: true,
    description:
      '7.4mm slim brushed rose-gold automatic dress reference with ivory porcelain dial and hand-stitched alligator-grain strap.',
    details: ['Automatic mechanical caliber', '38mm slim 7.4mm profile', 'Sapphire exhibition caseback'],
  },
  ...[
    ['Krono Bi-Compax Tachymeter Steel', 'Chronographs', 64500, IMG.chronoWatch],
    ['Monolith Ceramic Bezel Diver 200M', 'Sport & Diver', 59500, IMG.chronoWatch],
    ['Aether Dual-Time GMT Titanium', 'Sport & Diver', 71000, IMG.chronoWatch],
    ['Bauhaus Minimalist Bau-38 Ivory', 'Dress Watches', 48500, IMG.dressWatch],
    ['Atelier Small-Seconds Gold Dress', 'Dress Watches', 66000, IMG.dressWatch],
    ['Solstice Moonphase Automatic', 'Dress Watches', 79500, IMG.dressWatch],
    ['Nordic Field Automatic 39mm', 'Sport & Diver', 45500, IMG.chronoWatch],
    ['Obsidian Stealth PVD Chronograph', 'Chronographs', 62500, IMG.chronoWatch],
    ['Verona Sunburst Champagne 36mm', 'Dress Watches', 52000, IMG.dressWatch],
    ['Carbon-Forged Motorsport Chrono', 'Chronographs', 75000, IMG.chronoWatch],
    ['Alpine Titanium Solar Pilot', 'Sport & Diver', 54000, IMG.chronoWatch],
    ['Sovereign Roman-Numeral Classic', 'Dress Watches', 58000, IMG.dressWatch],
    ['Marine Bronze Automatic 41mm', 'Sport & Diver', 63000, IMG.chronoWatch],
    ['Brushed Steel Integrated Bracelet', 'Chronographs', 67000, IMG.chronoWatch],
    ['Atelier Square Tank Dress Watch', 'Dress Watches', 56500, IMG.dressWatch],
    ['Calibre 09 Open-Heart Automatic', 'Dress Watches', 82000, IMG.dressWatch],
  ].map(([name, subCategory, price, imageUrl]) => ({
    name: name as string,
    brand: 'NEXORA HOROLOGY',
    subCategory: subCategory as string,
    price: price as number,
    imageUrl: imageUrl as string,
    colors: DARK_COLORS,
    sizes: ['38mm', '40mm'],
    collectionId: 'col-atelier',
    description: `${name} assembled with anti-reflective sapphire glass, precision-regulated movement, and solid milled casework.`,
    details: ['Anti-reflective sapphire crystal', 'Quick-release spring bars', '2-year studio warranty'],
  })),
];

// ---------------------------------------------------------------------------
// 5. BAGS (20 items)
// ---------------------------------------------------------------------------
const BAGS_SPECS: Blueprint[] = [
  {
    id: 'prod-bag-01',
    name: 'Solstice Full-Grain Weekender',
    brand: 'NEXORA MAROQUINERIE',
    subCategory: 'Weekenders',
    price: 39500,
    originalPrice: 44000,
    discountLabel: 'Save 10%',
    imageUrl: IMG.toteBag,
    gallery: [IMG.toteBag, IMG.backpack],
    colors: LEATHER_COLORS,
    collectionId: 'col-sonics',
    isFeatured: true,
    description:
      'Hand-stitched vegetable-tanned full-grain calfskin weekender engineered to fit overhead cabins with solid brushed-brass hardware.',
    details: ['Full-grain calfskin', 'Padded 16" laptop sleeve', 'Dimensions: 48 × 29 × 22 cm'],
  },
  {
    id: 'prod-bag-02',
    name: 'Vanguard Calfskin Commuter Backpack',
    brand: 'NEXORA MAROQUINERIE',
    subCategory: 'Backpacks',
    price: 36000,
    imageUrl: IMG.backpack,
    colors: DARK_COLORS,
    collectionId: 'col-sonics',
    isFeatured: true,
    description:
      'Structured matte black pebbled calfskin backpack with concealed tech compartment, luggage pass-through, and brushed steel zips.',
    details: ['Pebbled Italian calfskin', '16" suspended laptop sleeve', 'Breathable sculpted back panel'],
  },
  ...[
    ['Atelier North-South Leather Tote', 'Totes & Briefs', 32500, IMG.toteBag],
    ['Milanese Slim Leather Document Brief', 'Totes & Briefs', 34000, IMG.toteBag],
    ['Kanso Ballistic Nylon & Leather Pack', 'Backpacks', 29500, IMG.backpack],
    ['Espresso Saddle-Leather Cabin Duffel', 'Weekenders', 43500, IMG.toteBag],
    ['Crossbody Pebbled Sling Messenger', 'Crossbody & Slings', 22500, IMG.backpack],
    ['Minimalist Flap Leather Camera Bag', 'Crossbody & Slings', 24800, IMG.toteBag],
    ['Architectural Suede & Calf Tote', 'Totes & Briefs', 31000, IMG.toteBag],
    ['Noir Roll-Top Waterproof Daypack', 'Backpacks', 27900, IMG.backpack],
    ['Garment-Folding Leather Suit Carrier', 'Weekenders', 46000, IMG.toteBag],
    ['Compact Calfskin Belt & Chest Sling', 'Crossbody & Slings', 19800, IMG.backpack],
    ['Zip-Top Structured Executive Brief', 'Totes & Briefs', 38500, IMG.toteBag],
    ['Raw Canvas & Bridle Trim Weekender', 'Weekenders', 33000, IMG.toteBag],
    ['Two-Tone Architectural Bucket Bag', 'Totes & Briefs', 28900, IMG.toteBag],
    ['Slim Folio 14" MacBook Leather Sleeve', 'Totes & Briefs', 14500, IMG.backpack],
    ['Convertible Leather Backpack-Tote', 'Backpacks', 35500, IMG.backpack],
    ['Transcontinental 45L Travel Holdall', 'Weekenders', 48500, IMG.toteBag],
    ['Matte Grained Mini Crossbody Pouch', 'Crossbody & Slings', 17500, IMG.backpack],
    ['Brushed Brass Buckle Messenger', 'Crossbody & Slings', 31800, IMG.toteBag],
  ].map(([name, subCategory, price, imageUrl]) => ({
    name: name as string,
    brand: 'NEXORA MAROQUINERIE',
    subCategory: subCategory as string,
    price: price as number,
    imageUrl: imageUrl as string,
    colors: LEATHER_COLORS,
    collectionId: 'col-sonics',
    description: `${name} crafted with edge-painted full-grain hides, custom metal hardware, and organic cotton lining.`,
    details: ['Vegetable-tanned full-grain leather', 'YKK Excella metal zippers', 'Includes cotton dust cover'],
  })),
];

// ---------------------------------------------------------------------------
// 6. ACCESSORIES (20 items)
// ---------------------------------------------------------------------------
const ACCESSORIES_SPECS: Blueprint[] = [
  {
    id: 'prod-acc-02',
    name: 'Solis Titanium Acetate Sunglasses',
    brand: 'NEXORA OPTICS',
    subCategory: 'Eyewear',
    price: 22500,
    imageUrl: IMG.eyewear,
    colors: DARK_COLORS,
    sizes: ['One Size'],
    collectionId: 'col-atelier',
    isFeatured: true,
    description:
      'Sculpted matte black Japanese Takiron acetate paired with brushed titanium bridge and polarized UV400 lenses.',
    details: ['Japanese titanium & acetate', '100% UVA/UVB polarized', 'Includes leather case'],
  },
  {
    id: 'prod-acc-03',
    name: 'Bridle Brass Belt & Cardholder Set',
    brand: 'NEXORA MAROQUINERIE',
    subCategory: 'Belts & Wallets',
    price: 14500,
    originalPrice: 17000,
    discountLabel: 'Gift Edit',
    imageUrl: IMG.beltWallet,
    colors: LEATHER_COLORS,
    sizes: ['32', '34', '36', '38'],
    collectionId: 'col-atelier',
    isFeatured: true,
    description:
      'Full-grain black calfskin dress belt with solid sand-cast brass buckle paired with a 6-slot stitched cardholder.',
    details: ['35mm full-grain bridle leather', 'Solid sand-cast brass buckle', 'RFID-shielded cardholder'],
  },
  ...[
    ['Kyoto Wireframe Beta-Titanium Frames', 'Eyewear', 21500, IMG.eyewear],
    ['Tortoise & Gold Polarized Navigator', 'Eyewear', 23800, IMG.eyewear],
    ['Monolith Thick-Rim Acetate Sun', 'Eyewear', 19500, IMG.eyewear],
    ['Blue-Light Studio Optical Frames', 'Eyewear', 18200, IMG.eyewear],
    ['Saddle-Leather 30mm Formal Belt', 'Belts & Wallets', 9800, IMG.beltWallet],
    ['Reversible Obsidian-Espresso Belt', 'Belts & Wallets', 11500, IMG.beltWallet],
    ['Minimalist 4-Slot Calf Cardholder', 'Belts & Wallets', 6900, IMG.beltWallet],
    ['Bifold Pebbled Grain Cash Wallet', 'Belts & Wallets', 9200, IMG.beltWallet],
    ['Zip-Around Passport Travel Folio', 'Belts & Wallets', 13400, IMG.beltWallet],
    ['Cashmere-Silk Fringed Winter Scarf', 'Scarves & Headwear', 14800, IMG.knit],
    ['Ribbed Virgin Merino Watch Beanie', 'Scarves & Headwear', 6500, IMG.knit],
    ['Japanese Twill Unstructured Cap', 'Scarves & Headwear', 5800, IMG.shirt],
    ['Lambskin Cashmere-Lined Driving Gloves', 'Scarves & Headwear', 12900, IMG.beltWallet],
    ['Woven Herringbone Silk Tie', 'Scarves & Headwear', 7400, IMG.shirt],
    ['Brushed Titanium Key Organizer', 'Belts & Wallets', 5200, IMG.beltWallet],
    ['Saffiano Leather Valet Catchall Tray', 'Belts & Wallets', 8900, IMG.beltWallet],
    ['Titanium Rimless Clip-On Sunglasses', 'Eyewear', 24500, IMG.eyewear],
    ['Braided Waxed-Cord & Leather Belt', 'Belts & Wallets', 8400, IMG.beltWallet],
  ].map(([name, subCategory, price, imageUrl]) => ({
    name: name as string,
    brand: 'NEXORA STUDIO',
    subCategory: subCategory as string,
    price: price as number,
    imageUrl: imageUrl as string,
    colors: DARK_COLORS,
    sizes: subCategory === 'Belts & Wallets' && (name as string).includes('Belt') ? ['32', '34', '36', '38'] : ['One Size'],
    collectionId: 'col-atelier',
    description: `${name} crafted for daily durability with refined matte finishes and architectural proportion.`,
    details: ['Studio-tested hardware', 'Presentation gift box included', 'Timeless minimalist profile'],
  })),
];

// ---------------------------------------------------------------------------
// 7. BEAUTY (18 items)
// ---------------------------------------------------------------------------
const BEAUTY_SPECS: Blueprint[] = [
  {
    id: 'prod-beauty-01',
    name: 'Botanical Amber Cellular Elixir',
    brand: 'NEXORA APOTHECARY',
    subCategory: 'Skincare',
    price: 12800,
    imageUrl: IMG.elixir,
    colors: [{ name: 'Amber Glass', hex: '#8F5624' }],
    sizes: ['30ml', '50ml'],
    collectionId: 'col-atelier',
    description:
      'Cold-pressed sea buckthorn, bakuchiol, and Damascus rosehip oil housed in UV-shielded amber glass.',
    details: ['30ml cold-pressed formula', 'Fragrance-free', 'Precision borosilicate pipette'],
  },
  {
    id: 'prod-beauty-02',
    name: 'Nocturne Oud & Vetiver Eau de Parfum',
    brand: 'NEXORA PARFUMS',
    subCategory: 'Fragrance',
    price: 21500,
    originalPrice: 24500,
    discountLabel: 'Extrait',
    imageUrl: IMG.perfume,
    colors: [{ name: 'Smoked Glass', hex: '#2E2B25' }],
    sizes: ['50ml', '100ml'],
    collectionId: 'col-atelier',
    isFeatured: true,
    description:
      'Extrait de parfum macerated with smoky agarwood, Haitian vetiver, Calabrian bergamot, and warm cedarwood.',
    details: ['28% pure parfum concentration', '12-hour skin longevity', 'Weighted solid brass magnetic cap'],
  },
  ...[
    ['Santal & Smoked Amber Extrait', 'Fragrance', 22800, IMG.perfume],
    ['Bergamot & White Cedar Eau de Parfum', 'Fragrance', 18900, IMG.perfume],
    ['Saffron Leather Reserve 100ml', 'Fragrance', 24500, IMG.perfume],
    ['Iris Concrete & Musk Skin Scent', 'Fragrance', 19400, IMG.perfume],
    ['Botanical Barrier Repair Night Cream', 'Skincare', 11200, IMG.elixir],
    ['Niacinamide & Hyaluronic Hydra Drops', 'Skincare', 9400, IMG.elixir],
    ['Damascus Rose Toning Hydrosol Mist', 'Skincare', 7800, IMG.elixir],
    ['Charcoal & Kaolin Clay Detox Mask', 'Skincare', 8500, IMG.elixir],
    ['Vitamin C 15% Ferulic Radiance Serum', 'Skincare', 13500, IMG.elixir],
    ['Cold-Pressed Jojoba Beard & Skin Oil', 'Grooming', 7200, IMG.elixir],
    ['Cedarwood Soothing Aftershave Balm', 'Grooming', 8100, IMG.elixir],
    ['Matte Volcanic Clay Hair Pomade', 'Grooming', 5400, IMG.elixir],
    ['Hinoki & Eucalyptus Hand Wash 500ml', 'Skincare', 6900, IMG.elixir],
    ['Shea & Neroli Restorative Hand Balm', 'Skincare', 6200, IMG.elixir],
    ['Discovery 5-Vial Parfum Coffret', 'Fragrance', 9800, IMG.perfume],
    ['Neroli & Fig Travel Cologne 30ml', 'Fragrance', 14200, IMG.perfume],
  ].map(([name, subCategory, price, imageUrl]) => ({
    name: name as string,
    brand: 'NEXORA APOTHECARY',
    subCategory: subCategory as string,
    price: price as number,
    imageUrl: imageUrl as string,
    colors: [{ name: 'Amber / Smoked', hex: '#7A542E' }],
    sizes: subCategory === 'Fragrance' ? ['50ml', '100ml'] : ['30ml', '50ml'],
    collectionId: 'col-atelier',
    description: `${name} formulated in small batches without parabens or synthetic dyes.`,
    details: ['Dermatologically tested', 'Recyclable architectural glass', 'Cruelty-free small batch'],
  })),
];

// ---------------------------------------------------------------------------
// 8. ELECTRONICS (18 items)
// ---------------------------------------------------------------------------
const ELECTRONICS_SPECS: Blueprint[] = [
  {
    id: 'prod-audio-01',
    name: 'Kanso Reference ANC Headphones',
    brand: 'NEXORA ACOUSTICS',
    subCategory: 'Over-Ear Audio',
    price: 54500,
    imageUrl: IMG.headphones,
    colors: DARK_COLORS,
    collectionId: 'col-sonics',
    isFeatured: true,
    description:
      'CNC-milled anodized aluminum acoustic chambers paired with lambskin cushions and hybrid adaptive noise cancellation.',
    details: ['40mm beryllium drivers', '42-hour battery life', 'Bluetooth 5.4 + USB-C DAC'],
  },
  ...[
    ['Studio One Planar Magnetic Headphones', 'Over-Ear Audio', 68000, IMG.headphones],
    ['Aether Wireless ANC Travel Cans', 'Over-Ear Audio', 48500, IMG.headphones],
    ['Monolith Open-Back Mastering Headphones', 'Over-Ear Audio', 62000, IMG.headphones],
    ['Pulse Aluminum True Wireless Earbuds', 'In-Ear & Portable', 26500, IMG.headphones],
    ['Titanium Acoustic Hi-Fi IEM Monitors', 'In-Ear & Portable', 29800, IMG.headphones],
    ['Pocket Balanced USB-C DAC Amp', 'In-Ear & Portable', 18500, IMG.headphones],
    ['Travertine & Aluminum Wireless Speaker', 'Desk & Charging', 44000, IMG.headphones],
    ['3-in-1 Anodized MagSafe Desk Dock', 'Desk & Charging', 19200, IMG.headphones],
    ['CNC Aluminum Mechanical Keyboard 75%', 'Desk & Charging', 34500, IMG.headphones],
    ['Braided Kevlar 140W GaN Fast Charger', 'Desk & Charging', 12400, IMG.headphones],
    ['Sapphire Glass Wireless Charging Pad', 'Desk & Charging', 14800, IMG.headphones],
    ['Machined Steel Studio Headphone Stand', 'Desk & Charging', 11500, IMG.headphones],
    ['Lambskin & Aluminum Studio Boom Mic', 'Over-Ear Audio', 31000, IMG.headphones],
    ['Nordic Portable Hi-Res Music Player', 'In-Ear & Portable', 42000, IMG.headphones],
    ['Minimalist E-Ink Smart Desk Clock', 'Desk & Charging', 16500, IMG.lamp],
    ['Noise-Isolating Flight Earphones', 'In-Ear & Portable', 15800, IMG.headphones],
    ['Studio Reference Desktop Monitor Pair', 'Desk & Charging', 58000, IMG.headphones],
  ].map(([name, subCategory, price, imageUrl]) => ({
    name: name as string,
    brand: 'NEXORA ACOUSTICS',
    subCategory: subCategory as string,
    price: price as number,
    imageUrl: imageUrl as string,
    colors: DARK_COLORS,
    collectionId: 'col-sonics',
    description: `${name} precision-machined from solid aluminum alloy for studio-grade acoustic fidelity and tactile control.`,
    details: ['CNC-anodized aluminum chassis', 'USB-C fast charging', '2-year hardware warranty'],
  })),
];

// ---------------------------------------------------------------------------
// 9. HOME & LIVING (18 items)
// ---------------------------------------------------------------------------
const HOME_SPECS: Blueprint[] = [
  {
    id: 'prod-home-01',
    name: 'Travertine Monolith Table Lamp',
    brand: 'NEXORA OBJECTS',
    subCategory: 'Lighting',
    price: 32000,
    imageUrl: IMG.lamp,
    colors: [
      { name: 'Raw Travertine / Brass', hex: '#D8CFC2' },
      { name: 'Brushed Bronze', hex: '#8E7242' },
    ],
    collectionId: 'col-atelier',
    isFeatured: true,
    description:
      'Turned solid raw travertine base crowned with a spun brushed-brass dome emitting warm 2700K indirect architectural light.',
    details: ['Solid honed travertine', 'Dimmable 2700K warm LED', 'Braided linen cord'],
  },
  ...[
    ['Alabaster & Brass Bedside Sconce', 'Lighting', 28500, IMG.lamp],
    ['Cordless Rechargeable Brass Table Light', 'Lighting', 22500, IMG.lamp],
    ['Sculpted Ceramic & Eucalyptus Vessel', 'Vessels & Decor', 11800, IMG.elixir],
    ['Honed Limestone Catchall Pedestal', 'Vessels & Decor', 14200, IMG.lamp],
    ['Smoked Glass & Cedar Scented Candle', 'Home Fragrance', 8400, IMG.perfume],
    ['Travertine Reed Diffuser Vessel 250ml', 'Home Fragrance', 12900, IMG.elixir],
    ['Amber Glass Room & Linen Mist', 'Home Fragrance', 7600, IMG.elixir],
    ['Handwoven Merino Wool Sofa Throw', 'Textiles', 24500, IMG.knit],
    ['400TC Stonewashed Belgian Linen Throw', 'Textiles', 19800, IMG.shirt],
    ['Brushed Brass Desk Pen & Tray Set', 'Desk Objects', 13500, IMG.lamp],
    ['Solid Marble Architectural Bookends', 'Vessels & Decor', 16800, IMG.lamp],
    ['Saddle-Leather & Linen Guest Notebook', 'Desk Objects', 7200, IMG.lamp],
    ['Minimalist Matte Stoneware Tea Set', 'Vessels & Decor', 18400, IMG.elixir],
    ['Turned Walnut & Brass Incense Holder', 'Home Fragrance', 6400, IMG.perfume],
    ['Architectural Floor Reading Lamp', 'Lighting', 46500, IMG.lamp],
    ['Raw Travertine Tissue & Valet Box', 'Vessels & Decor', 15200, IMG.lamp],
    ['Cashmere-Blend Decorative Cushion Pair', 'Textiles', 17500, IMG.knit],
  ].map(([name, subCategory, price, imageUrl]) => ({
    name: name as string,
    brand: 'NEXORA OBJECTS',
    subCategory: subCategory as string,
    price: price as number,
    imageUrl: imageUrl as string,
    colors: [
      { name: 'Raw Travertine', hex: '#D8CFC2' },
      { name: 'Warm Brass', hex: '#B99A63' },
    ],
    collectionId: 'col-atelier',
    description: `${name} crafted from honest natural stone, solid brass, and organic textiles to bring calm to modern interiors.`,
    details: ['Natural stone & solid brass', 'Hand-finished surfaces', 'Protective felt base'],
  })),
];

export const SEED_PRODUCTS: Product[] = [
  ...buildDepartmentProducts('Clothing', 'CLT', CLOTHING_SPECS, 0),
  ...buildDepartmentProducts('Jackets', 'JKT', JACKETS_SPECS, 3),
  ...buildDepartmentProducts('Shoes', 'SHO', SHOES_SPECS, 6),
  ...buildDepartmentProducts('Watches', 'WTH', WATCHES_SPECS, 9),
  ...buildDepartmentProducts('Bags', 'BAG', BAGS_SPECS, 12),
  ...buildDepartmentProducts('Accessories', 'ACC', ACCESSORIES_SPECS, 15),
  ...buildDepartmentProducts('Beauty', 'BTY', BEAUTY_SPECS, 18),
  ...buildDepartmentProducts('Electronics', 'ELC', ELECTRONICS_SPECS, 21),
  ...buildDepartmentProducts('Home & Living', 'HOM', HOME_SPECS, 24),
];

export const SEED_REVIEWS: Review[] = [
  {
    id: 'rev-sample-1',
    productId: 'prod-chrono-01',
    productName: 'Aethelgard Titanium Chronograph',
    customerName: 'Zainab Tariq',
    rating: 5,
    comment:
      'The weight of the brushed titanium feels effortless on the wrist, and the champagne indices catch natural daylight without glare.',
    verifiedPurchase: false,
    isSamplePreview: true,
    createdAt: '2026-11-21T10:00:00.000Z',
  },
  {
    id: 'rev-sample-2',
    productId: 'prod-shoe-02',
    productName: 'Cortina Italian Calfskin Sneaker',
    customerName: 'Hamza Raza',
    rating: 5,
    comment:
      'Zero break-in time. The calfskin leather and Margom sole sit cleanly under tailored trousers as well as relaxed denim.',
    verifiedPurchase: false,
    isSamplePreview: true,
    createdAt: '2026-11-23T14:15:00.000Z',
  },
  {
    id: 'rev-sample-3',
    productId: 'prod-jkt-01',
    productName: 'Noir Lambskin Flight Jacket',
    customerName: 'Amina Siddiqui',
    rating: 5,
    comment:
      'Supple matte leather with a clean shoulder line and sturdy two-way hardware. Easily the finest jacket in my wardrobe.',
    verifiedPurchase: false,
    isSamplePreview: true,
    createdAt: '2026-11-26T16:40:00.000Z',
  },
];
