import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  SEED_CATEGORIES,
  SEED_COLLECTIONS,
  SEED_PRODUCTS,
  SEED_PROMOS,
  SEED_REVIEWS,
  SEED_SITE_SETTINGS,
} from './src/data/seedCatalog';
import type {
  CategoryItem,
  CollectionItem,
  CustomerProfile,
  NewsletterSubscriber,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  PromoOffer,
  Review,
  SiteSettings,
} from './src/types';

dotenv.config();

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'nexora-store.json');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface StoredCustomer extends CustomerProfile {
  passwordHash: string;
  passwordSalt: string;
}

interface StoredAdmin {
  email: string;
  passwordHash: string;
  passwordSalt: string;
  claimedAt: string;
}

interface PersistedStore {
  products: Product[];
  categories: CategoryItem[];
  collections: CollectionItem[];
  siteSettings: SiteSettings;
  promoOffers: PromoOffer[];
  orders: Order[];
  customers: StoredCustomer[];
  reviews: Review[];
  subscribers: NewsletterSubscriber[];
  admin: StoredAdmin | null;
}

function loadStore(): PersistedStore {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedStore>;
      const existingProducts: Product[] = Array.isArray(parsed.products)
        ? parsed.products
        : [];
      const seedProductMap = new Map(SEED_PRODUCTS.map((sp) => [sp.id, sp]));
      const existingIds = new Set(existingProducts.map((p) => p.id));

      const migratedExisting = existingProducts.map((p) => {
        const seedMatch = seedProductMap.get(p.id);
        if (seedMatch) {
          return {
            ...p,
            category: seedMatch.category,
            subCategory: seedMatch.subCategory,
            imageUrl: seedMatch.imageUrl,
            gallery: seedMatch.gallery,
            sizes: seedMatch.sizes,
            details: seedMatch.details,
            description: seedMatch.description,
            collectionId: seedMatch.collectionId,
            isDemoCatalog: true,
          };
        }
        if (!p.imageUrl || p.imageUrl.startsWith('svg:')) {
          const fallbackImg =
            p.imageUrl === 'svg:shoes'
              ? '/src/assets/images/product_sneakers_studio_1796215219065.jpg'
              : p.imageUrl === 'svg:home'
                ? '/src/assets/images/product_travertine_lamp_1796215745264.jpg'
                : '/src/assets/images/product_titanium_eyewear_1796215220448.jpg';
          return {
            ...p,
            imageUrl: fallbackImg,
            gallery: [fallbackImg],
          };
        }
        return p;
      });

      const missingSeeds = SEED_PRODUCTS.filter((sp) => !existingIds.has(sp.id));
      const mergedProducts = [...migratedExisting, ...missingSeeds];

      const seedColMap = new Map(SEED_COLLECTIONS.map((c) => [c.id, c]));
      const existingCols = Array.isArray(parsed.collections)
        ? parsed.collections
        : [];
      const existingColIds = new Set(existingCols.map((c) => c.id));
      const migratedCols = [
        ...existingCols.map((c) => {
          const sc = seedColMap.get(c.id);
          if (sc && (!c.imageUrl || c.imageUrl.startsWith('svg:'))) {
            return { ...c, imageUrl: sc.imageUrl };
          }
          return c;
        }),
        ...SEED_COLLECTIONS.filter((sc) => !existingColIds.has(sc.id)),
      ];

      const nextSettings: SiteSettings = {
        ...SEED_SITE_SETTINGS,
        ...(parsed.siteSettings || {}),
        heroImageUrl:
          parsed.siteSettings?.heroImageUrl &&
          !parsed.siteSettings.heroImageUrl.startsWith('svg:')
            ? parsed.siteSettings.heroImageUrl
            : SEED_SITE_SETTINGS.heroImageUrl,
        philosophyImageUrl:
          parsed.siteSettings?.philosophyImageUrl &&
          !parsed.siteSettings.philosophyImageUrl.startsWith('svg:')
            ? parsed.siteSettings.philosophyImageUrl
            : SEED_SITE_SETTINGS.philosophyImageUrl,
        aboutImageUrl:
          parsed.siteSettings?.aboutImageUrl &&
          !parsed.siteSettings.aboutImageUrl.startsWith('svg:')
            ? parsed.siteSettings.aboutImageUrl
            : SEED_SITE_SETTINGS.aboutImageUrl,
      };

      const seedCatMap = new Map(SEED_CATEGORIES.map((c) => [c.id, c]));
      const existingCats =
        Array.isArray(parsed.categories) && parsed.categories.length > 0
          ? parsed.categories
          : SEED_CATEGORIES;
      const existingCatIds = new Set(existingCats.map((c) => c.id));
      const migratedCats = [
        ...existingCats.map((c) => {
          const sc = seedCatMap.get(c.id);
          if (sc && (!c.imageUrl || c.imageUrl.startsWith('svg:'))) {
            return { ...sc, ...c, imageUrl: sc.imageUrl };
          }
          return c;
        }),
        ...SEED_CATEGORIES.filter((sc) => !existingCatIds.has(sc.id)),
      ];

      const nextStore: PersistedStore = {
        products: mergedProducts,
        categories: migratedCats,
        collections: migratedCols,
        siteSettings: nextSettings,
        promoOffers: Array.isArray(parsed.promoOffers)
          ? parsed.promoOffers
          : SEED_PROMOS,
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        customers: Array.isArray(parsed.customers) ? parsed.customers : [],
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : SEED_REVIEWS,
        subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : [],
        admin: parsed.admin || null,
      };

      if (
        missingSeeds.length > 0 ||
        existingProducts.some((p) => p.imageUrl?.startsWith('svg:'))
      ) {
        fs.writeFileSync(STORE_PATH, JSON.stringify(nextStore, null, 2), 'utf8');
      }

      return nextStore;
    }
  } catch (err) {
    console.error('Failed to load persisted store, initializing defaults:', err);
  }
  const initial: PersistedStore = {
    products: SEED_PRODUCTS,
    categories: SEED_CATEGORIES,
    collections: SEED_COLLECTIONS,
    siteSettings: SEED_SITE_SETTINGS,
    promoOffers: SEED_PROMOS,
    orders: [],
    customers: [],
    reviews: SEED_REVIEWS,
    subscribers: [],
    admin: null,
  };
  fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
  return initial;
}

let store: PersistedStore = loadStore();

function saveStore() {
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function hashPassword(password: string, existingSalt?: string) {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

interface TokenPayload {
  sub: string;
  email: string;
  role: 'customer' | 'admin';
  exp: number;
}

function signToken(payload: Omit<TokenPayload, 'exp'>, ttlMs: number): string {
  const full: TokenPayload = {
    ...payload,
    exp: Date.now() + ttlMs,
  };
  const body = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [body, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(body)
      .digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8')
    ) as TokenPayload;
    if (!decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function getBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice('Bearer '.length).trim();
}

interface AuthedRequest extends Request {
  auth?: TokenPayload;
}

function requireCustomer(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = getBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'customer') {
    return res.status(401).json({ error: 'Invalid or expired customer session.' });
  }
  req.auth = payload;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = getBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'admin') {
    return res.status(403).json({ error: 'Admin privileges required.' });
  }
  req.auth = payload;
  next();
}

function stripCustomerSecret(c: StoredCustomer): CustomerProfile {
  return {
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    wishlist: c.wishlist,
    addresses: c.addresses,
    createdAt: c.createdAt,
  };
}

function computeBestSellerIds(): string[] {
  const tally = new Map<string, number>();
  for (const order of store.orders) {
    if (order.status === 'Cancelled') continue;
    for (const item of order.items) {
      tally.set(item.productId, (tally.get(item.productId) || 0) + item.quantity);
    }
  }
  return Array.from(tally.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);
}

function isSafeImageUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  if (url.startsWith('/src/assets/images/')) return true;
  if (url.startsWith('/uploads/')) return true;
  if (url.startsWith('svg:')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  // Safely serve uploaded product images with path traversal protection
  app.get('/uploads/:filename', (req, res) => {
    const safeName = path.basename(req.params.filename || '');
    if (!safeName || !/^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$/.test(safeName)) {
      return res.status(400).json({ error: 'Invalid filename.' });
    }
    const resolved = path.resolve(UPLOADS_DIR, safeName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      return res.status(403).json({ error: 'Access denied.' });
    }
    if (!fs.existsSync(resolved)) {
      return res.status(404).json({ error: 'File not found.' });
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(resolved);
  });

  // ---------------------------------------------------------------------------
  // PUBLIC STOREFRONT API
  // ---------------------------------------------------------------------------
  app.get('/api/storefront', (_req, res) => {
    res.json({
      products: store.products,
      categories: store.categories,
      collections: store.collections,
      siteSettings: store.siteSettings,
      promoOffers: store.promoOffers.filter((p) => p.active),
      bestSellerIds: computeBestSellerIds(),
      reviews: store.reviews,
    });
  });

  app.post('/api/promo/validate', (req, res) => {
    const code = String(req.body?.code || '').trim().toUpperCase();
    const subtotal = Number(req.body?.subtotal || 0);
    if (!code) {
      return res.status(400).json({ error: 'Please enter a promo code.' });
    }
    const offer = store.promoOffers.find(
      (p) => p.active && p.code.toUpperCase() === code
    );
    if (!offer) {
      return res.status(404).json({ error: 'Promo code is invalid or expired.' });
    }
    if (subtotal < offer.minOrderAmount) {
      return res.status(400).json({
        error: `Minimum order of PKR ${offer.minOrderAmount.toLocaleString()} required for ${offer.code}.`,
      });
    }
    const discountAmount = Math.round((subtotal * offer.discountPercent) / 100);
    res.json({
      valid: true,
      code: offer.code,
      discountPercent: offer.discountPercent,
      discountAmount,
      title: offer.title,
    });
  });

  app.post('/api/orders', (req: AuthedRequest, res) => {
    const body = req.body || {};
    const customerName = String(body.customerName || '').trim();
    const customerEmail = String(body.customerEmail || '').trim().toLowerCase();
    const customerPhone = String(body.customerPhone || '').trim();
    const shippingAddress = body.shippingAddress || {};
    const addressLine = String(shippingAddress.addressLine || '').trim();
    const city = String(shippingAddress.city || '').trim();
    const postalCode = String(shippingAddress.postalCode || '').trim();
    const shippingMethod =
      body.shippingMethod === 'express' ? 'express' : 'standard';
    const paymentMethod: PaymentMethod =
      body.paymentMethod === 'bank_transfer' ? 'bank_transfer' : 'cod';
    const paymentReference = String(body.paymentReference || '').trim();
    const promoCode = String(body.promoCode || '').trim().toUpperCase();
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (
      !customerName ||
      !customerEmail ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) ||
      !customerPhone ||
      !addressLine ||
      !city ||
      !postalCode
    ) {
      return res
        .status(400)
        .json({ error: 'Please complete all customer and shipping details.' });
    }

    if (rawItems.length === 0) {
      return res.status(400).json({ error: 'Your bag is empty.' });
    }

    if (paymentMethod === 'bank_transfer' && paymentReference.length < 4) {
      return res.status(400).json({
        error: 'Please provide your IBFT / bank transfer reference number.',
      });
    }

    // Recompute prices and validate stock strictly on the server
    const verifiedItems: OrderItem[] = [];
    let subtotal = 0;

    for (const raw of rawItems) {
      const productId = String(raw.productId || '');
      const quantity = Math.max(1, Math.floor(Number(raw.quantity || 1)));
      const product = store.products.find((p) => p.id === productId);
      if (!product) {
        return res.status(400).json({ error: 'One or more products are unavailable.' });
      }
      if (product.stock < quantity) {
        return res.status(400).json({
          error: `Insufficient stock for ${product.name} (${product.stock} remaining).`,
        });
      }
      subtotal += product.price * quantity;
      verifiedItems.push({
        productId: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        quantity,
        color: raw.color ? String(raw.color) : undefined,
        size: raw.size ? String(raw.size) : undefined,
        imageUrl: product.imageUrl,
      });
    }

    let discountAmount = 0;
    let appliedPromoCode: string | undefined;
    if (promoCode) {
      const offer = store.promoOffers.find(
        (p) => p.active && p.code.toUpperCase() === promoCode
      );
      if (offer && subtotal >= offer.minOrderAmount) {
        discountAmount = Math.round((subtotal * offer.discountPercent) / 100);
        appliedPromoCode = offer.code;
      }
    }

    const expressFee = Math.max(0, Number(store.siteSettings.expressShippingFee ?? 1200));
    const standardFee = Math.max(0, Number(store.siteSettings.standardShippingFee ?? 450));
    const freeThreshold = Math.max(0, Number(store.siteSettings.freeShippingThreshold ?? 25000));
    const baseShipping =
      shippingMethod === 'express'
        ? expressFee
        : subtotal >= freeThreshold
          ? 0
          : standardFee;
    const total = Math.max(0, subtotal - discountAmount + baseShipping);

    // Decrement stock
    for (const item of verifiedItems) {
      const prod = store.products.find((p) => p.id === item.productId);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.quantity);
      }
    }

    // Attach optional authenticated customer ID
    const token = getBearerToken(req);
    const payload = token ? verifyToken(token) : null;
    const customerId =
      payload && payload.role === 'customer' ? payload.sub : undefined;

    const now = new Date().toISOString();
    const orderNumber = `NX-${1040 + store.orders.length + 1}`;
    const newOrder: Order = {
      id: crypto.randomUUID(),
      orderNumber,
      customerId,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress: {
        addressLine,
        city,
        postalCode,
        country: 'Pakistan',
      },
      shippingMethod,
      paymentMethod,
      paymentReference:
        paymentMethod === 'bank_transfer' ? paymentReference : undefined,
      paymentStatus:
        paymentMethod === 'bank_transfer'
          ? 'awaiting_bank_verification'
          : 'cod_pending',
      status: 'Pending',
      items: verifiedItems,
      subtotal,
      shippingFee: baseShipping,
      discountAmount,
      promoCode: appliedPromoCode,
      total,
      createdAt: now,
      updatedAt: now,
    };

    store.orders.unshift(newOrder);
    saveStore();

    res.status(201).json({ order: newOrder });
  });

  app.get('/api/orders/track/:orderNumber', (req, res) => {
    const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
    const email = String(req.query.email || '').trim().toLowerCase();
    if (!orderNumber || !email) {
      return res
        .status(400)
        .json({ error: 'Order number and email are required to track an order.' });
    }
    const order = store.orders.find(
      (o) =>
        o.orderNumber.toUpperCase() === orderNumber &&
        o.customerEmail.toLowerCase() === email
    );
    if (!order) {
      return res
        .status(404)
        .json({ error: 'No matching order found for those credentials.' });
    }
    res.json({ order });
  });

  app.post('/api/reviews', (req: AuthedRequest, res) => {
    const productId = String(req.body?.productId || '').trim();
    const customerName = String(req.body?.customerName || '').trim();
    const comment = String(req.body?.comment || '').trim();
    const rating = Math.min(5, Math.max(1, Math.round(Number(req.body?.rating || 5))));

    const product = store.products.find((p) => p.id === productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    if (!customerName || comment.length < 8) {
      return res.status(400).json({
        error: 'Please enter your name and a review of at least 8 characters.',
      });
    }

    // Only mark verifiedPurchase true when an authenticated customer actually ordered this product
    let verifiedPurchase = false;
    const token = getBearerToken(req);
    const payload = token ? verifyToken(token) : null;
    if (payload && payload.role === 'customer') {
      verifiedPurchase = store.orders.some(
        (o) =>
          (o.customerId === payload.sub ||
            o.customerEmail.toLowerCase() === payload.email.toLowerCase()) &&
          o.status !== 'Cancelled' &&
          o.items.some((item) => item.productId === productId)
      );
    }

    const review: Review = {
      id: crypto.randomUUID(),
      productId: product.id,
      productName: product.name,
      customerName,
      rating,
      comment,
      verifiedPurchase,
      isSamplePreview: false,
      createdAt: new Date().toISOString(),
    };

    store.reviews.unshift(review);
    saveStore();
    res.status(201).json({ review });
  });

  app.post('/api/newsletter', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    const existing = store.subscribers.find((s) => s.email === email);
    if (existing) {
      return res.json({
        subscribed: true,
        alreadySubscribed: true,
        message: 'You are already on the NEXORA private list.',
      });
    }
    const sub: NewsletterSubscriber = {
      id: crypto.randomUUID(),
      email,
      subscribedAt: new Date().toISOString(),
    };
    store.subscribers.unshift(sub);
    saveStore();
    res.status(201).json({
      subscribed: true,
      message: 'Welcome to NEXORA Private Dispatch.',
    });
  });

  // ---------------------------------------------------------------------------
  // CUSTOMER AUTH & ACCOUNT API
  // ---------------------------------------------------------------------------
  app.post('/api/auth/register', (req, res) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = String(req.body?.phone || '').trim();
    const password = String(req.body?.password || '');

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Valid name and email are required.' });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: 'Password must be at least 6 characters long.' });
    }
    if (store.customers.some((c) => c.email === email)) {
      return res
        .status(409)
        .json({ error: 'An account with this email already exists.' });
    }

    const { salt, hash } = hashPassword(password);
    const guestWishlist = Array.isArray(req.body?.wishlist)
      ? req.body.wishlist.filter((id: unknown) => typeof id === 'string')
      : [];

    const customer: StoredCustomer = {
      id: crypto.randomUUID(),
      name,
      email,
      phone,
      wishlist: guestWishlist,
      addresses: [],
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: new Date().toISOString(),
    };

    store.customers.unshift(customer);
    saveStore();

    const token = signToken(
      { sub: customer.id, email: customer.email, role: 'customer' },
      7 * 24 * 60 * 60 * 1000
    );
    res.status(201).json({ token, customer: stripCustomerSecret(customer) });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    const customer = store.customers.find((c) => c.email === email);
    if (
      !customer ||
      !verifyPassword(password, customer.passwordSalt, customer.passwordHash)
    ) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(
      { sub: customer.id, email: customer.email, role: 'customer' },
      7 * 24 * 60 * 60 * 1000
    );
    res.json({ token, customer: stripCustomerSecret(customer) });
  });

  app.post('/api/auth/forgot-password', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    // Always return a neutral response without leaking account existence or tokens
    res.json({
      message:
        'If an account matches this email, recovery instructions have been queued. Contact concierge@nexora.pk if immediate assistance is needed.',
    });
  });

  app.get('/api/account/me', requireCustomer, (req: AuthedRequest, res) => {
    const customer = store.customers.find((c) => c.id === req.auth!.sub);
    if (!customer) {
      return res.status(404).json({ error: 'Account not found.' });
    }
    const orders = store.orders.filter(
      (o) =>
        o.customerId === customer.id ||
        o.customerEmail.toLowerCase() === customer.email.toLowerCase()
    );
    res.json({ customer: stripCustomerSecret(customer), orders });
  });

  app.patch('/api/account/profile', requireCustomer, (req: AuthedRequest, res) => {
    const customer = store.customers.find((c) => c.id === req.auth!.sub);
    if (!customer) {
      return res.status(404).json({ error: 'Account not found.' });
    }
    const name = String(req.body?.name || customer.name).trim();
    const phone = String(req.body?.phone ?? customer.phone).trim();
    if (!name) {
      return res.status(400).json({ error: 'Name cannot be empty.' });
    }
    customer.name = name;
    customer.phone = phone;
    saveStore();
    res.json({ customer: stripCustomerSecret(customer) });
  });

  app.post(
    '/api/account/wishlist/toggle',
    requireCustomer,
    (req: AuthedRequest, res) => {
      const customer = store.customers.find((c) => c.id === req.auth!.sub);
      if (!customer) {
        return res.status(404).json({ error: 'Account not found.' });
      }
      const productId = String(req.body?.productId || '');
      if (!store.products.some((p) => p.id === productId)) {
        return res.status(404).json({ error: 'Product not found.' });
      }
      if (customer.wishlist.includes(productId)) {
        customer.wishlist = customer.wishlist.filter((id) => id !== productId);
      } else {
        customer.wishlist.push(productId);
      }
      saveStore();
      res.json({ wishlist: customer.wishlist });
    }
  );

  app.post('/api/account/addresses', requireCustomer, (req: AuthedRequest, res) => {
    const customer = store.customers.find((c) => c.id === req.auth!.sub);
    if (!customer) {
      return res.status(404).json({ error: 'Account not found.' });
    }
    const label = String(req.body?.label || 'Home').trim();
    const fullName = String(req.body?.fullName || customer.name).trim();
    const phone = String(req.body?.phone || customer.phone).trim();
    const addressLine = String(req.body?.addressLine || '').trim();
    const city = String(req.body?.city || '').trim();
    const postalCode = String(req.body?.postalCode || '').trim();
    if (!addressLine || !city || !postalCode || !phone) {
      return res
        .status(400)
        .json({ error: 'Please complete all address fields.' });
    }
    customer.addresses.push({
      id: crypto.randomUUID(),
      label,
      fullName,
      phone,
      addressLine,
      city,
      postalCode,
      isDefault: customer.addresses.length === 0,
    });
    saveStore();
    res.status(201).json({ addresses: customer.addresses });
  });

  app.delete(
    '/api/account/addresses/:id',
    requireCustomer,
    (req: AuthedRequest, res) => {
      const customer = store.customers.find((c) => c.id === req.auth!.sub);
      if (!customer) {
        return res.status(404).json({ error: 'Account not found.' });
      }
      customer.addresses = customer.addresses.filter((a) => a.id !== req.params.id);
      saveStore();
      res.json({ addresses: customer.addresses });
    }
  );

  // ---------------------------------------------------------------------------
  // ADMIN AUTH & DASHBOARD API
  // ---------------------------------------------------------------------------
  app.get('/api/admin/status', (_req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    res.json({
      usesEnvPasscode: envPasscode.length > 0,
      isClaimed: envPasscode.length > 0 || store.admin !== null,
      adminEmailHint: store.admin ? store.admin.email : null,
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0 || store.admin !== null) {
      return res.status(403).json({
        error: 'Admin workspace is already configured. Please sign in.',
      });
    }
    const rawEmail = String(req.body?.email || '').trim().toLowerCase();
    const email = rawEmail || 'studio@nexora.pk';
    const password = String(req.body?.password || '');
    if (rawEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return res.status(400).json({ error: 'Valid admin email is required.' });
    }
    if (password.length < 8) {
      return res
        .status(400)
        .json({ error: 'Admin password must be at least 8 characters.' });
    }
    const { salt, hash } = hashPassword(password);
    store.admin = {
      email,
      passwordHash: hash,
      passwordSalt: salt,
      claimedAt: new Date().toISOString(),
    };
    saveStore();

    const token = signToken(
      { sub: 'admin-root', email, role: 'admin' },
      12 * 60 * 60 * 1000
    );
    res.status(201).json({ token, admin: { email } });
  });

  app.post('/api/admin/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();

    if (!password) {
      return res.status(400).json({ error: 'Password is required.' });
    }

    if (envPasscode.length > 0) {
      const provided = Buffer.from(password);
      const expected = Buffer.from(envPasscode);
      if (
        provided.length !== expected.length ||
        !crypto.timingSafeEqual(provided, expected)
      ) {
        return res.status(401).json({ error: 'Invalid administrator password.' });
      }
      const adminEmail = email || store.admin?.email || 'studio@nexora.pk';
      const token = signToken(
        { sub: 'admin-root', email: adminEmail, role: 'admin' },
        12 * 60 * 60 * 1000
      );
      return res.json({ token, admin: { email: adminEmail } });
    }

    if (!store.admin) {
      return res.status(400).json({
        error: 'No admin password configured yet. Please set it in First-Run Setup.',
      });
    }

    if (email && store.admin.email.toLowerCase() !== email) {
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }

    if (!verifyPassword(password, store.admin.passwordSalt, store.admin.passwordHash)) {
      return res.status(401).json({ error: 'Invalid administrator password.' });
    }

    const token = signToken(
      { sub: 'admin-root', email: store.admin.email, role: 'admin' },
      12 * 60 * 60 * 1000
    );
    res.json({ token, admin: { email: store.admin.email } });
  });

  app.post('/api/admin/change-password', requireAdmin, (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      return res.status(400).json({
        error:
          'Password is controlled by the server ADMIN_PASSCODE secret. Update it in Settings -> Secrets.',
      });
    }
    const currentPassword = String(req.body?.currentPassword || '');
    const newPassword = String(req.body?.newPassword || '');
    if (!store.admin) {
      return res.status(400).json({ error: 'Admin account not initialized.' });
    }
    if (!verifyPassword(currentPassword, store.admin.passwordSalt, store.admin.passwordHash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    if (newPassword.length < 8) {
      return res
        .status(400)
        .json({ error: 'New password must be at least 8 characters.' });
    }
    const { salt, hash } = hashPassword(newPassword);
    store.admin = {
      ...store.admin,
      passwordHash: hash,
      passwordSalt: salt,
    };
    saveStore();
    res.json({ updated: true });
  });

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const activeOrders = store.orders.filter((o) => o.status !== 'Cancelled');
    const totalSales = activeOrders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = store.orders.length;
    const totalProducts = store.products.length;
    const totalCustomers = store.customers.length;

    // Group revenue by day for clean analytics
    const revenueByDayMap = new Map<string, { revenue: number; orders: number }>();
    for (const o of activeOrders) {
      const day = o.createdAt.slice(0, 10);
      const curr = revenueByDayMap.get(day) || { revenue: 0, orders: 0 };
      curr.revenue += o.total;
      curr.orders += 1;
      revenueByDayMap.set(day, curr);
    }

    const customerSummaries = store.customers.map((c) => {
      const customerOrders = store.orders.filter(
        (o) =>
          o.customerId === c.id ||
          o.customerEmail.toLowerCase() === c.email.toLowerCase()
      );
      return {
        ...stripCustomerSecret(c),
        orderCount: customerOrders.length,
        totalSpent: customerOrders
          .filter((o) => o.status !== 'Cancelled')
          .reduce((s, o) => s + o.total, 0),
      };
    });

    res.json({
      usesEnvPasscode: Boolean((process.env.ADMIN_PASSCODE || '').trim()),
      metrics: {
        totalSales,
        totalOrders,
        totalProducts,
        totalCustomers,
      },
      revenueSeries: Array.from(revenueByDayMap.entries()).map(([date, data]) => ({
        date,
        ...data,
      })),
      products: store.products,
      orders: store.orders,
      customers: customerSummaries,
      categories: store.categories,
      collections: store.collections,
      promoOffers: store.promoOffers,
      siteSettings: store.siteSettings,
      subscribers: store.subscribers,
      reviews: store.reviews,
    });
  });

  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const dataUrl = String(req.body?.dataUrl || '');
    const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
      dataUrl
    );
    if (!match) {
      return res
        .status(400)
        .json({ error: 'Only PNG, JPEG, or WEBP image uploads are supported.' });
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.byteLength > 3 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image must be smaller than 3MB.' });
    }
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const filename = `${crypto.randomUUID()}.${ext}`;
    const dest = path.resolve(UPLOADS_DIR, filename);
    if (!dest.startsWith(UPLOADS_DIR + path.sep)) {
      return res.status(403).json({ error: 'Invalid upload destination.' });
    }
    fs.writeFileSync(dest, buffer);
    res.status(201).json({ url: `/uploads/${filename}` });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const b = req.body || {};
    const name = String(b.name || '').trim();
    const brand = String(b.brand || 'NEXORA STUDIO').trim();
    const category = b.category;
    const price = Number(b.price);
    const stock = Math.max(0, Math.floor(Number(b.stock ?? 10)));
    const imageUrl = String(
      b.imageUrl || '/src/assets/images/product_titanium_eyewear_1796215220448.jpg'
    ).trim();

    if (!name || !category || !Number.isFinite(price) || price <= 0) {
      return res
        .status(400)
        .json({ error: 'Valid product name, category, and positive price are required.' });
    }
    if (!isSafeImageUrl(imageUrl)) {
      return res.status(400).json({ error: 'Invalid image URL scheme.' });
    }

    const product: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      sku: String(b.sku || `NX-${Math.floor(1000 + Math.random() * 9000)}`).trim(),
      name,
      brand,
      category,
      subCategory: b.subCategory ? String(b.subCategory).trim() : undefined,
      collectionId: b.collectionId ? String(b.collectionId) : undefined,
      price,
      originalPrice:
        b.originalPrice && Number(b.originalPrice) > price
          ? Number(b.originalPrice)
          : undefined,
      discountLabel: b.discountLabel ? String(b.discountLabel).trim() : undefined,
      description: String(b.description || 'Crafted for modern luxury living.').trim(),
      details: Array.isArray(b.details)
        ? b.details.map((d: unknown) => String(d).trim()).filter(Boolean)
        : ['Studio-inspected quality', 'Complimentary signature packaging'],
      imageUrl,
      gallery: [imageUrl],
      colors:
        Array.isArray(b.colors) && b.colors.length > 0
          ? b.colors
          : [{ name: 'Obsidian', hex: '#111111' }],
      sizes: Array.isArray(b.sizes) && b.sizes.length > 0 ? b.sizes : undefined,
      stock,
      isNewArrival: Boolean(b.isNewArrival ?? true),
      isFeatured: Boolean(b.isFeatured ?? true),
      isDemoCatalog: false,
      createdAt: new Date().toISOString(),
    };

    store.products.unshift(product);
    saveStore();
    res.status(201).json({ product });
  });

  app.patch('/api/admin/products/:id', requireAdmin, (req, res) => {
    const idx = store.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    const existing = store.products[idx];
    const b = req.body || {};
    if (b.imageUrl !== undefined && !isSafeImageUrl(String(b.imageUrl))) {
      return res.status(400).json({ error: 'Invalid image URL scheme.' });
    }
    const nextImageUrl = b.imageUrl !== undefined ? String(b.imageUrl) : existing.imageUrl;
    const updated: Product = {
      ...existing,
      sku: b.sku !== undefined ? String(b.sku).trim() || existing.sku : existing.sku,
      name: b.name !== undefined ? String(b.name).trim() : existing.name,
      brand: b.brand !== undefined ? String(b.brand).trim() : existing.brand,
      category: b.category !== undefined ? b.category : existing.category,
      subCategory:
        b.subCategory !== undefined
          ? String(b.subCategory).trim() || undefined
          : existing.subCategory,
      collectionId:
        b.collectionId !== undefined
          ? String(b.collectionId).trim() || undefined
          : existing.collectionId,
      price:
        b.price !== undefined && Number(b.price) > 0
          ? Number(b.price)
          : existing.price,
      originalPrice:
        b.originalPrice !== undefined
          ? Number(b.originalPrice) > 0
            ? Number(b.originalPrice)
            : undefined
          : existing.originalPrice,
      discountLabel:
        b.discountLabel !== undefined
          ? String(b.discountLabel).trim() || undefined
          : existing.discountLabel,
      stock:
        b.stock !== undefined
          ? Math.max(0, Math.floor(Number(b.stock)))
          : existing.stock,
      description:
        b.description !== undefined
          ? String(b.description).trim()
          : existing.description,
      details: Array.isArray(b.details)
        ? b.details.map((d: unknown) => String(d).trim()).filter(Boolean)
        : existing.details,
      sizes: Array.isArray(b.sizes)
        ? b.sizes.map((s: unknown) => String(s).trim()).filter(Boolean)
        : existing.sizes,
      imageUrl: nextImageUrl,
      gallery:
        b.imageUrl !== undefined
          ? Array.from(new Set([nextImageUrl, ...(existing.gallery || []).filter((g) => !g.startsWith('svg:'))]))
          : existing.gallery,
      isNewArrival:
        b.isNewArrival !== undefined
          ? Boolean(b.isNewArrival)
          : existing.isNewArrival,
      isFeatured:
        b.isFeatured !== undefined ? Boolean(b.isFeatured) : existing.isFeatured,
    };
    store.products[idx] = updated;
    saveStore();
    res.json({ product: updated });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const before = store.products.length;
    store.products = store.products.filter((p) => p.id !== req.params.id);
    if (store.products.length === before) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    saveStore();
    res.json({ deleted: true });
  });

  app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
    const allowed: OrderStatus[] = [
      'Pending',
      'Processing',
      'Shipped',
      'Delivered',
      'Cancelled',
    ];
    const order = store.orders.find((o) => o.id === req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    if (req.body?.status !== undefined) {
      const status = req.body.status as OrderStatus;
      if (!allowed.includes(status)) {
        return res.status(400).json({ error: 'Invalid order status.' });
      }
      order.status = status;
    }
    if (
      req.body?.paymentStatus &&
      ['cod_pending', 'awaiting_bank_verification', 'verified'].includes(
        req.body.paymentStatus
      )
    ) {
      order.paymentStatus = req.body.paymentStatus;
    }
    order.updatedAt = new Date().toISOString();
    saveStore();
    res.json({ order });
  });

  app.patch('/api/admin/website/settings', requireAdmin, (req, res) => {
    const b = req.body || {};
    for (const imgField of ['heroImageUrl', 'philosophyImageUrl', 'aboutImageUrl'] as const) {
      if (b[imgField] !== undefined && !isSafeImageUrl(String(b[imgField]))) {
        return res.status(400).json({ error: `Invalid image URL for ${imgField}.` });
      }
    }

    const str = (key: keyof SiteSettings, fallback: string) =>
      b[key] !== undefined ? String(b[key]).trim() : fallback;

    const s = store.siteSettings;
    store.siteSettings = {
      ...s,
      brandName: str('brandName', s.brandName) || 'NEXORA',
      tagline: str('tagline', s.tagline),
      introEnabled:
        b.introEnabled !== undefined ? Boolean(b.introEnabled) : s.introEnabled,
      heroHeading: str('heroHeading', s.heroHeading),
      heroDescription: str('heroDescription', s.heroDescription),
      heroImageUrl: str('heroImageUrl', s.heroImageUrl),
      heroPrimaryCta: str('heroPrimaryCta', s.heroPrimaryCta),
      heroSecondaryCta: str('heroSecondaryCta', s.heroSecondaryCta),
      promoBannerText: str('promoBannerText', s.promoBannerText),
      promoBannerActive:
        b.promoBannerActive !== undefined
          ? Boolean(b.promoBannerActive)
          : s.promoBannerActive,
      categoriesKicker: str('categoriesKicker', s.categoriesKicker),
      categoriesHeading: str('categoriesHeading', s.categoriesHeading),
      featuredKicker: str('featuredKicker', s.featuredKicker),
      featuredHeading: str('featuredHeading', s.featuredHeading),
      editorialKicker: str('editorialKicker', s.editorialKicker),
      editorialHeading: str('editorialHeading', s.editorialHeading),
      editorialDescription: str('editorialDescription', s.editorialDescription),
      philosophyKicker: str('philosophyKicker', s.philosophyKicker),
      philosophyHeading: str('philosophyHeading', s.philosophyHeading),
      philosophyImageUrl: str('philosophyImageUrl', s.philosophyImageUrl),
      reviewsKicker: str('reviewsKicker', s.reviewsKicker),
      reviewsHeading: str('reviewsHeading', s.reviewsHeading),
      newsletterKicker: str('newsletterKicker', s.newsletterKicker),
      newsletterHeading: str('newsletterHeading', s.newsletterHeading),
      newsletterDescription: str('newsletterDescription', s.newsletterDescription),
      aboutHeroKicker: str('aboutHeroKicker', s.aboutHeroKicker),
      aboutHeroHeading: str('aboutHeroHeading', s.aboutHeroHeading),
      aboutIntroText: str('aboutIntroText', s.aboutIntroText),
      aboutImageUrl: str('aboutImageUrl', s.aboutImageUrl),
      aboutMissionTitle: str('aboutMissionTitle', s.aboutMissionTitle),
      aboutMissionText: str('aboutMissionText', s.aboutMissionText),
      aboutVisionTitle: str('aboutVisionTitle', s.aboutVisionTitle),
      aboutVisionText: str('aboutVisionText', s.aboutVisionText),
      aboutQualityTitle: str('aboutQualityTitle', s.aboutQualityTitle),
      aboutQualityText: str('aboutQualityText', s.aboutQualityText),
      aboutCtaHeading: str('aboutCtaHeading', s.aboutCtaHeading),
      footerBio: str('footerBio', s.footerBio),
      conciergeEmail: str('conciergeEmail', s.conciergeEmail),
      studioLocations: str('studioLocations', s.studioLocations),
      freeShippingThreshold:
        b.freeShippingThreshold !== undefined
          ? Math.max(0, Math.round(Number(b.freeShippingThreshold)))
          : s.freeShippingThreshold,
      standardShippingFee:
        b.standardShippingFee !== undefined
          ? Math.max(0, Math.round(Number(b.standardShippingFee)))
          : s.standardShippingFee,
      expressShippingFee:
        b.expressShippingFee !== undefined
          ? Math.max(0, Math.round(Number(b.expressShippingFee)))
          : s.expressShippingFee,
      bankAccountDetails: str('bankAccountDetails', s.bankAccountDetails),
    };
    saveStore();
    res.json({ siteSettings: store.siteSettings });
  });

  app.post('/api/admin/website/promos', requireAdmin, (req, res) => {
    const code = String(req.body?.code || '').trim().toUpperCase();
    const title = String(req.body?.title || '').trim();
    const discountPercent = Math.min(
      80,
      Math.max(1, Math.round(Number(req.body?.discountPercent || 10)))
    );
    const minOrderAmount = Math.max(0, Math.round(Number(req.body?.minOrderAmount || 0)));
    if (!code || !title) {
      return res.status(400).json({ error: 'Promo code and title are required.' });
    }
    const promo: PromoOffer = {
      id: `promo-${crypto.randomUUID().slice(0, 6)}`,
      code,
      title,
      discountPercent,
      minOrderAmount,
      active: true,
    };
    store.promoOffers.unshift(promo);
    saveStore();
    res.status(201).json({ promoOffers: store.promoOffers });
  });

  app.patch('/api/admin/website/promos/:id', requireAdmin, (req, res) => {
    const promo = store.promoOffers.find((p) => p.id === req.params.id);
    if (!promo) return res.status(404).json({ error: 'Promo not found.' });
    promo.active = Boolean(req.body?.active ?? !promo.active);
    saveStore();
    res.json({ promoOffers: store.promoOffers });
  });

  app.delete('/api/admin/website/promos/:id', requireAdmin, (req, res) => {
    store.promoOffers = store.promoOffers.filter((p) => p.id !== req.params.id);
    saveStore();
    res.json({ promoOffers: store.promoOffers });
  });

  app.post('/api/admin/website/categories', requireAdmin, (req, res) => {
    const b = req.body || {};
    const name = String(b.name || '').trim() as CategoryItem['name'];
    const headline = String(b.headline || `${name.toUpperCase()} COLLECTION.`).trim();
    const subtitle = String(b.subtitle || '').trim();
    const description = String(b.description || '').trim();
    const imageUrl = String(
      b.imageUrl || '/src/assets/images/product_tailored_shirt_1796215218471.jpg'
    ).trim();
    if (!name) {
      return res.status(400).json({ error: 'Department name is required.' });
    }
    if (!isSafeImageUrl(imageUrl)) {
      return res.status(400).json({ error: 'Invalid department image URL.' });
    }
    const slug =
      String(b.slug || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-') ||
      name
        .toLowerCase()
        .replace(/&/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const cat: CategoryItem = {
      id: `cat-${crypto.randomUUID().slice(0, 6)}`,
      slug,
      name,
      headline,
      subtitle,
      description,
      imageUrl,
      featured: Boolean(b.featured ?? true),
    };
    store.categories.push(cat);
    saveStore();
    res.status(201).json({ categories: store.categories });
  });

  app.patch('/api/admin/website/categories/:id', requireAdmin, (req, res) => {
    const cat = store.categories.find((c) => c.id === req.params.id);
    if (!cat) return res.status(404).json({ error: 'Category not found.' });
    const b = req.body || {};
    if (b.imageUrl !== undefined && !isSafeImageUrl(String(b.imageUrl))) {
      return res.status(400).json({ error: 'Invalid category image URL.' });
    }
    if (b.name !== undefined && String(b.name).trim()) {
      cat.name = String(b.name).trim() as CategoryItem['name'];
    }
    if (b.headline !== undefined) cat.headline = String(b.headline).trim();
    if (b.subtitle !== undefined) cat.subtitle = String(b.subtitle).trim();
    if (b.description !== undefined) cat.description = String(b.description).trim();
    if (b.imageUrl !== undefined) cat.imageUrl = String(b.imageUrl).trim();
    if (b.featured !== undefined) cat.featured = Boolean(b.featured);
    saveStore();
    res.json({ categories: store.categories });
  });

  app.delete('/api/admin/website/categories/:id', requireAdmin, (req, res) => {
    store.categories = store.categories.filter((c) => c.id !== req.params.id);
    saveStore();
    res.json({ categories: store.categories });
  });

  app.post('/api/admin/website/collections', requireAdmin, (req, res) => {
    const b = req.body || {};
    const title = String(b.title || '').trim();
    const subtitle = String(b.subtitle || '').trim();
    const description = String(b.description || '').trim();
    const accentNote = String(b.accentNote || 'Curated Capsule').trim();
    const imageUrl = String(
      b.imageUrl || '/src/assets/images/product_leather_jacket_1796215218925.jpg'
    ).trim();
    if (!title) {
      return res.status(400).json({ error: 'Collection title is required.' });
    }
    if (!isSafeImageUrl(imageUrl)) {
      return res.status(400).json({ error: 'Invalid collection image URL.' });
    }
    const col: CollectionItem = {
      id: `col-${crypto.randomUUID().slice(0, 6)}`,
      title,
      subtitle,
      description,
      accentNote,
      imageUrl,
    };
    store.collections.push(col);
    saveStore();
    res.status(201).json({ collections: store.collections });
  });

  app.patch('/api/admin/website/collections/:id', requireAdmin, (req, res) => {
    const col = store.collections.find((c) => c.id === req.params.id);
    if (!col) return res.status(404).json({ error: 'Collection not found.' });
    const b = req.body || {};
    if (b.imageUrl !== undefined && !isSafeImageUrl(String(b.imageUrl))) {
      return res.status(400).json({ error: 'Invalid collection image URL.' });
    }
    if (b.title !== undefined) col.title = String(b.title).trim();
    if (b.subtitle !== undefined) col.subtitle = String(b.subtitle).trim();
    if (b.description !== undefined) col.description = String(b.description).trim();
    if (b.accentNote !== undefined) col.accentNote = String(b.accentNote).trim();
    if (b.imageUrl !== undefined) col.imageUrl = String(b.imageUrl).trim();
    saveStore();
    res.json({ collections: store.collections });
  });

  app.delete('/api/admin/website/collections/:id', requireAdmin, (req, res) => {
    store.collections = store.collections.filter((c) => c.id !== req.params.id);
    saveStore();
    res.json({ collections: store.collections });
  });

  app.delete('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    store.reviews = store.reviews.filter((r) => r.id !== req.params.id);
    saveStore();
    res.json({ reviews: store.reviews });
  });

  // ---------------------------------------------------------------------------
  // VITE / STATIC SERVING
  // ---------------------------------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NEXORA platform running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
