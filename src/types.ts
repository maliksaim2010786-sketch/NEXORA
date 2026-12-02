export type CategoryId =
  | 'Clothing'
  | 'Jackets'
  | 'Shoes'
  | 'Watches'
  | 'Bags'
  | 'Accessories'
  | 'Beauty'
  | 'Electronics'
  | 'Home & Living'
  | 'Fashion';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: CategoryId;
  subCategory?: string;
  collectionId?: string;
  price: number;
  originalPrice?: number;
  discountLabel?: string;
  description: string;
  details: string[];
  imageUrl: string;
  gallery?: string[];
  colors: ProductColor[];
  sizes?: string[];
  stock: number;
  isNewArrival?: boolean;
  isFeatured?: boolean;
  isDemoCatalog?: boolean;
  createdAt: string;
}

export interface CategoryItem {
  id: string;
  slug: string;
  name: CategoryId;
  headline: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  featured: boolean;
}

export interface CollectionItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  accentNote: string;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  isSamplePreview?: boolean;
  createdAt: string;
}

export interface PromoOffer {
  id: string;
  code: string;
  title: string;
  discountPercent: number;
  minOrderAmount: number;
  active: boolean;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  introEnabled: boolean;
  heroHeading: string;
  heroDescription: string;
  heroImageUrl: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  promoBannerText: string;
  promoBannerActive: boolean;
  categoriesKicker: string;
  categoriesHeading: string;
  featuredKicker: string;
  featuredHeading: string;
  editorialKicker: string;
  editorialHeading: string;
  editorialDescription: string;
  philosophyKicker: string;
  philosophyHeading: string;
  philosophyImageUrl: string;
  reviewsKicker: string;
  reviewsHeading: string;
  newsletterKicker: string;
  newsletterHeading: string;
  newsletterDescription: string;
  aboutHeroKicker: string;
  aboutHeroHeading: string;
  aboutIntroText: string;
  aboutImageUrl: string;
  aboutMissionTitle: string;
  aboutMissionText: string;
  aboutVisionTitle: string;
  aboutVisionText: string;
  aboutQualityTitle: string;
  aboutQualityText: string;
  aboutCtaHeading: string;
  footerBio: string;
  conciergeEmail: string;
  studioLocations: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  expressShippingFee: number;
  bankAccountDetails: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  postalCode: string;
  isDefault?: boolean;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  wishlist: string[];
  addresses: SavedAddress[];
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  price: number;
  quantity: number;
  color?: string;
  size?: string;
  imageUrl: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'cod' | 'bank_transfer';

export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    addressLine: string;
    city: string;
    postalCode: string;
    country: string;
  };
  shippingMethod: 'standard' | 'express';
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  paymentStatus: 'cod_pending' | 'awaiting_bank_verification' | 'verified';
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  promoCode?: string;
  total: number;
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
}

export interface StorefrontPayload {
  products: Product[];
  categories: CategoryItem[];
  collections: CollectionItem[];
  siteSettings: SiteSettings;
  promoOffers: PromoOffer[];
  bestSellerIds: string[];
  reviews: Review[];
}

export interface CartItem {
  key: string;
  product: Product;
  quantity: number;
  color?: string;
  size?: string;
}
