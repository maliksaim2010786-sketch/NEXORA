import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { motion } from 'motion/react';
import {
  SEED_CATEGORIES,
  SEED_COLLECTIONS,
  SEED_PRODUCTS,
  SEED_PROMOS,
  SEED_REVIEWS,
  SEED_SITE_SETTINGS,
} from '../data/seedCatalog';
import type {
  CartItem,
  CategoryId,
  CategoryItem,
  CollectionItem,
  CustomerProfile,
  Order,
  Product,
  PromoOffer,
  Review,
  SiteSettings,
  StorefrontPayload,
} from '../types';
import { LUXURY_EASE } from '../components/MotionSystem';

export type PageRoute =
  | 'home'
  | 'shop'
  | 'categories'
  | 'category'
  | 'new-arrivals'
  | 'best-sellers'
  | 'collections'
  | 'product'
  | 'checkout'
  | 'account'
  | 'about'
  | 'admin';

export function categoryNameToSlug(name: CategoryId | string): string {
  return name
    .toLowerCase()
    .replace(/&/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function parseLocation(categoriesList: CategoryItem[]): {
  route: PageRoute;
  productId: string | null;
  category: CategoryId | 'All';
  categorySlug: string | null;
  collectionId: string | null;
} {
  const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const parts = rawPath.split('/').filter(Boolean);

  if (parts.length === 0) {
    return {
      route: 'home',
      productId: null,
      category: 'All',
      categorySlug: null,
      collectionId: null,
    };
  }

  const [first, second] = parts;
  if (first === 'shop') {
    return {
      route: 'shop',
      productId: null,
      category: 'All',
      categorySlug: null,
      collectionId: null,
    };
  }
  if (first === 'categories') {
    return {
      route: 'categories',
      productId: null,
      category: 'All',
      categorySlug: null,
      collectionId: null,
    };
  }
  if (first === 'category' && second) {
    const matched = categoriesList.find(
      (c) => c.slug === second || categoryNameToSlug(c.name) === second
    );
    return {
      route: 'category',
      productId: null,
      category: matched ? matched.name : 'All',
      categorySlug: second,
      collectionId: null,
    };
  }
  if (first === 'new-arrivals') {
    return {
      route: 'new-arrivals',
      productId: null,
      category: 'All',
      categorySlug: null,
      collectionId: null,
    };
  }
  if (first === 'best-sellers') {
    return {
      route: 'best-sellers',
      productId: null,
      category: 'All',
      categorySlug: null,
      collectionId: null,
    };
  }
  if (first === 'collections') {
    return {
      route: 'collections',
      productId: null,
      category: 'All',
      categorySlug: null,
      collectionId: second || null,
    };
  }
  if (first === 'product' && second) {
    return {
      route: 'product',
      productId: second,
      category: 'All',
      categorySlug: null,
      collectionId: null,
    };
  }
  if (first === 'checkout') {
    return {
      route: 'checkout',
      productId: null,
      category: 'All',
      categorySlug: null,
      collectionId: null,
    };
  }
  if (first === 'account') {
    return {
      route: 'account',
      productId: null,
      category: 'All',
      categorySlug: null,
      collectionId: null,
    };
  }
  if (first === 'about') {
    return {
      route: 'about',
      productId: null,
      category: 'All',
      categorySlug: null,
      collectionId: null,
    };
  }
  if (first === 'admin') {
    return {
      route: 'admin',
      productId: null,
      category: 'All',
      categorySlug: null,
      collectionId: null,
    };
  }

  return {
    route: 'home',
    productId: null,
    category: 'All',
    categorySlug: null,
    collectionId: null,
  };
}

interface FlyingArtifact {
  id: string;
  imageUrl: string;
  startX: number;
  startY: number;
  startW: number;
  startH: number;
  endX: number;
  endY: number;
}

interface StoreContextValue {
  route: PageRoute;
  selectedProductId: string | null;
  selectedCategory: CategoryId | 'All';
  selectedCategorySlug: string | null;
  selectedCollectionId: string | null;
  navigate: (
    next: PageRoute,
    options?: {
      productId?: string;
      category?: CategoryId | 'All';
      categorySlug?: string;
      collectionId?: string;
    }
  ) => void;
  products: Product[];
  categories: CategoryItem[];
  collections: CollectionItem[];
  siteSettings: SiteSettings;
  promoOffers: PromoOffer[];
  bestSellerIds: string[];
  reviews: Review[];
  refreshStorefront: () => Promise<void>;

  // Cart & Flying animation
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  bagIconRef: React.RefObject<HTMLButtonElement | null>;
  bagBounceKey: number;
  toastMessage: string | null;
  addToCart: (
    product: Product,
    options?: {
      quantity?: number;
      color?: string;
      size?: string;
      sourceRect?: DOMRect | null;
      openDrawer?: boolean;
    }
  ) => void;
  updateCartQty: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;

  // Quick View & Search overlays
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  recentSearches: string[];
  addRecentSearch: (q: string) => void;

  // Wishlist
  wishlist: string[];
  wishlistPulseKey: number;
  toggleWishlist: (productId: string) => Promise<void>;

  // Customer Auth (Bearer token kept strictly in React memory)
  customer: CustomerProfile | null;
  customerToken: string | null;
  customerOrders: Order[];
  loginCustomer: (email: string, password: string) => Promise<void>;
  registerCustomer: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<void>;
  logoutCustomer: () => void;
  refreshCustomerProfile: () => Promise<void>;

  // Admin Auth (Bearer token kept strictly in React memory)
  adminToken: string | null;
  adminEmail: string | null;
  setAdminSession: (token: string | null, email: string | null) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const formatPKR = (amount: number) =>
  `PKR ${Math.round(amount).toLocaleString('en-PK')}`;

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const initial = parseLocation(SEED_CATEGORIES);
  const [route, setRoute] = useState<PageRoute>(initial.route);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    initial.productId
  );
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'All'>(
    initial.category
  );
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string | null>(
    initial.categorySlug
  );
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(
    initial.collectionId
  );

  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(SEED_CATEGORIES);
  const [collections, setCollections] =
    useState<CollectionItem[]>(SEED_COLLECTIONS);
  const [siteSettings, setSiteSettings] =
    useState<SiteSettings>(SEED_SITE_SETTINGS);
  const [promoOffers, setPromoOffers] = useState<PromoOffer[]>(SEED_PROMOS);
  const [bestSellerIds, setBestSellerIds] = useState<string[]>([]);
  const [reviews, setReviews] = useState<Review[]>(SEED_REVIEWS);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = sessionStorage.getItem('nexora_cart');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const bagIconRef = useRef<HTMLButtonElement | null>(null);
  const [bagBounceKey, setBagBounceKey] = useState(0);
  const [flyingArtifacts, setFlyingArtifacts] = useState<FlyingArtifact[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Shoes',
    'Leather Jacket',
    'Chronograph',
    'Poplin Overshirt',
  ]);

  const [guestWishlist, setGuestWishlist] = useState<string[]>(() => {
    try {
      const saved = sessionStorage.getItem('nexora_wishlist');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [wishlistPulseKey, setWishlistPulseKey] = useState(0);

  const [customerToken, setCustomerToken] = useState<string | null>(null);
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);

  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  const refreshStorefront = useCallback(async () => {
    try {
      const res = await fetch('/api/storefront');
      if (!res.ok) return;
      const data = (await res.json()) as StorefrontPayload;
      setProducts(data.products);
      setCategories(data.categories);
      setCollections(data.collections);
      setSiteSettings(data.siteSettings);
      setPromoOffers(data.promoOffers);
      setBestSellerIds(data.bestSellerIds);
      setReviews(data.reviews);
    } catch (err) {
      console.error('Failed to load storefront data:', err);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  useEffect(() => {
    if (siteSettings.brandName) {
      document.title = `${siteSettings.brandName} — ${siteSettings.tagline || 'SHOP BEYOND ORDINARY.'}`;
    }
  }, [siteSettings.brandName, siteSettings.tagline]);

  // Listen to browser Back / Forward buttons for true multi-page navigation
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseLocation(categories);
      setRoute(parsed.route);
      setSelectedProductId(parsed.productId);
      setSelectedCategory(parsed.category);
      setSelectedCategorySlug(parsed.categorySlug);
      setSelectedCollectionId(parsed.collectionId);
      setSearchOpen(false);
      setQuickViewProduct(null);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [categories]);

  useEffect(() => {
    try {
      sessionStorage.setItem('nexora_cart', JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      sessionStorage.setItem('nexora_wishlist', JSON.stringify(guestWishlist));
    } catch {
      // ignore
    }
  }, [guestWishlist]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  const navigate = useCallback(
    (
      next: PageRoute,
      options?: {
        productId?: string;
        category?: CategoryId | 'All';
        categorySlug?: string;
        collectionId?: string;
      }
    ) => {
      // If navigating to shop with a specific category, route to dedicated /category/:slug page
      let resolvedRoute: PageRoute = next;
      let resolvedCategory = options?.category ?? 'All';
      let resolvedSlug = options?.categorySlug ?? null;

      if (
        (next === 'shop' || next === 'category') &&
        resolvedCategory !== 'All'
      ) {
        resolvedRoute = 'category';
        const catObj = categories.find((c) => c.name === resolvedCategory);
        resolvedSlug = catObj?.slug || categoryNameToSlug(resolvedCategory);
      } else if (next === 'category' && resolvedSlug) {
        const catObj = categories.find((c) => c.slug === resolvedSlug);
        resolvedCategory = catObj ? catObj.name : 'All';
      }

      let pathUrl = '/';
      switch (resolvedRoute) {
        case 'home':
          pathUrl = '/';
          break;
        case 'shop':
          pathUrl = '/shop';
          break;
        case 'categories':
          pathUrl = '/categories';
          break;
        case 'category':
          pathUrl = `/category/${resolvedSlug || 'clothing'}`;
          break;
        case 'new-arrivals':
          pathUrl = '/new-arrivals';
          break;
        case 'best-sellers':
          pathUrl = '/best-sellers';
          break;
        case 'collections':
          pathUrl = options?.collectionId
            ? `/collections/${options.collectionId}`
            : '/collections';
          break;
        case 'product':
          pathUrl = `/product/${options?.productId || ''}`;
          break;
        case 'checkout':
          pathUrl = '/checkout';
          break;
        case 'account':
          pathUrl = '/account';
          break;
        case 'about':
          pathUrl = '/about';
          break;
        case 'admin':
          pathUrl = '/admin';
          break;
      }

      if (window.location.pathname !== pathUrl) {
        window.history.pushState({}, '', pathUrl);
      }

      setRoute(resolvedRoute);
      if (options?.productId !== undefined) {
        setSelectedProductId(options.productId);
      }
      setSelectedCategory(resolvedCategory);
      setSelectedCategorySlug(resolvedSlug);
      if (options?.collectionId !== undefined) {
        setSelectedCollectionId(options.collectionId);
      }
      setSearchOpen(false);
      setQuickViewProduct(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [categories]
  );

  const commitCartItem = useCallback(
    (
      product: Product,
      quantity: number,
      color?: string,
      size?: string,
      openDrawer?: boolean
    ) => {
      const chosenColor = color || product.colors[0]?.name;
      const chosenSize = size || product.sizes?.[0];
      const key = `${product.id}__${chosenColor || ''}__${chosenSize || ''}`;
      setCart((prev) => {
        const idx = prev.findIndex((item) => item.key === key);
        if (idx > -1) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: Math.min(product.stock, updated[idx].quantity + quantity),
          };
          return updated;
        }
        return [
          ...prev,
          {
            key,
            product,
            quantity: Math.min(product.stock, quantity),
            color: chosenColor,
            size: chosenSize,
          },
        ];
      });
      setBagBounceKey((k) => k + 1);
      showToast('ADDED TO YOUR BAG.');
      if (openDrawer) {
        setCartOpen(true);
      }
    },
    [showToast]
  );

  const addToCart = useCallback(
    (
      product: Product,
      options?: {
        quantity?: number;
        color?: string;
        size?: string;
        sourceRect?: DOMRect | null;
        openDrawer?: boolean;
      }
    ) => {
      if (product.stock <= 0) {
        showToast('CURRENTLY OUT OF STOCK.');
        return;
      }
      const quantity = options?.quantity ?? 1;
      const sourceRect = options?.sourceRect;
      const bagRect = bagIconRef.current?.getBoundingClientRect();

      if (sourceRect && bagRect && sourceRect.width > 0) {
        const artifactId = `${product.id}-${Date.now()}-${Math.random()}`;
        const artifact: FlyingArtifact = {
          id: artifactId,
          imageUrl: product.imageUrl,
          startX: sourceRect.left,
          startY: sourceRect.top,
          startW: sourceRect.width,
          startH: sourceRect.height,
          endX: bagRect.left + bagRect.width / 2,
          endY: bagRect.top + bagRect.height / 2,
        };
        setFlyingArtifacts((prev) => [...prev, artifact]);

        window.setTimeout(() => {
          setFlyingArtifacts((prev) => prev.filter((a) => a.id !== artifactId));
          commitCartItem(
            product,
            quantity,
            options?.color,
            options?.size,
            options?.openDrawer
          );
        }, 640);
      } else {
        commitCartItem(
          product,
          quantity,
          options?.color,
          options?.size,
          options?.openDrawer
        );
      }
    },
    [commitCartItem, showToast]
  );

  const updateCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.key !== key) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          return {
            ...item,
            quantity: Math.min(item.product.stock, nextQty),
          };
        })
        .filter((x): x is CartItem => x !== null)
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const addRecentSearch = useCallback((q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((x) => x !== clean)].slice(0, 5)
    );
  }, []);

  const wishlist = customer ? customer.wishlist : guestWishlist;

  const toggleWishlist = useCallback(
    async (productId: string) => {
      setWishlistPulseKey((k) => k + 1);
      if (customerToken && customer) {
        try {
          const res = await fetch('/api/account/wishlist/toggle', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${customerToken}`,
            },
            body: JSON.stringify({ productId }),
          });
          if (res.ok) {
            const data = (await res.json()) as { wishlist: string[] };
            setCustomer((prev) =>
              prev ? { ...prev, wishlist: data.wishlist } : prev
            );
          }
        } catch (err) {
          console.error('Wishlist update failed:', err);
        }
      } else {
        setGuestWishlist((prev) =>
          prev.includes(productId)
            ? prev.filter((id) => id !== productId)
            : [...prev, productId]
        );
      }
    },
    [customer, customerToken]
  );

  const refreshCustomerProfile = useCallback(async () => {
    if (!customerToken) return;
    const res = await fetch('/api/account/me', {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    if (res.ok) {
      const data = (await res.json()) as {
        customer: CustomerProfile;
        orders: Order[];
      };
      setCustomer(data.customer);
      setCustomerOrders(data.orders);
    }
  }, [customerToken]);

  const loginCustomer = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Unable to sign in.');
    setCustomerToken(data.token);
    setCustomer(data.customer);
    const meRes = await fetch('/api/account/me', {
      headers: { Authorization: `Bearer ${data.token}` },
    });
    if (meRes.ok) {
      const meData = await meRes.json();
      setCustomerOrders(meData.orders || []);
    }
  }, []);

  const registerCustomer = useCallback(
    async (payload: {
      name: string;
      email: string;
      phone: string;
      password: string;
    }) => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, wishlist: guestWishlist }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to create account.');
      setCustomerToken(data.token);
      setCustomer(data.customer);
      setCustomerOrders([]);
    },
    [guestWishlist]
  );

  const logoutCustomer = useCallback(() => {
    setCustomerToken(null);
    setCustomer(null);
    setCustomerOrders([]);
  }, []);

  const setAdminSession = useCallback(
    (token: string | null, email: string | null) => {
      setAdminToken(token);
      setAdminEmail(email);
    },
    []
  );

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        route,
        selectedProductId,
        selectedCategory,
        selectedCategorySlug,
        selectedCollectionId,
        navigate,
        products,
        categories,
        collections,
        siteSettings,
        promoOffers,
        bestSellerIds,
        reviews,
        refreshStorefront,
        cart,
        cartCount,
        cartSubtotal,
        cartOpen,
        setCartOpen,
        bagIconRef,
        bagBounceKey,
        toastMessage,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        quickViewProduct,
        setQuickViewProduct,
        searchOpen,
        setSearchOpen,
        recentSearches,
        addRecentSearch,
        wishlist,
        wishlistPulseKey,
        toggleWishlist,
        customer,
        customerToken,
        customerOrders,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        refreshCustomerProfile,
        adminToken,
        adminEmail,
        setAdminSession,
      }}
    >
      {children}

      {/* Flying Add-to-Cart Image Portal with golden glow trail */}
      <div className="pointer-events-none fixed inset-0 z-[130] overflow-hidden">
        {flyingArtifacts.map((item) => {
          const dx = item.endX - (item.startX + item.startW / 2);
          const dy = item.endY - (item.startY + item.startH / 2);
          return (
            <motion.div
              key={item.id}
              initial={{
                x: item.startX,
                y: item.startY,
                width: item.startW,
                height: item.startH,
                scale: 1,
                opacity: 0.96,
                borderRadius: 4,
              }}
              animate={{
                x: [item.startX, item.startX + dx * 0.45, item.startX + dx],
                y: [
                  item.startY,
                  Math.min(item.startY, item.endY) - 65,
                  item.startY + dy,
                ],
                scale: [1, 0.52, 0.16],
                opacity: [0.96, 0.92, 0.25],
                borderRadius: [4, 24, 999],
              }}
              transition={{
                duration: 0.64,
                times: [0, 0.48, 1],
                ease: LUXURY_EASE,
              }}
              style={{
                boxShadow:
                  '0 18px 40px rgba(17,17,17,0.28), 0 0 28px rgba(185,154,99,0.55)',
              }}
              className="fixed top-0 left-0 overflow-hidden bg-[#F5F5F3] ring-1 ring-[#B99A63]/60 origin-center"
            >
              {item.imageUrl.startsWith('svg:') ? (
                <div className="w-full h-full bg-[#F5F5F3] flex items-center justify-center text-xs font-display tracking-widest text-[#111111]">
                  NEXORA
                </div>
              ) : (
                <img
                  src={item.imageUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Confirmation Toast: "ADDED TO YOUR BAG." */}
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.28, ease: LUXURY_EASE }}
          className="fixed bottom-6 right-6 z-[140] flex items-center gap-4 bg-[#111111] text-white px-5 py-3.5 shadow-2xl border border-white/10"
          role="status"
          aria-live="polite"
        >
          <span className="h-2 w-2 bg-[#B99A63]" aria-hidden="true" />
          <span className="text-xs font-medium tracking-[0.2em] uppercase">
            {toastMessage}
          </span>
          {toastMessage === 'ADDED TO YOUR BAG.' && (
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setCartOpen(true);
              }}
              className="text-xs tracking-[0.16em] uppercase text-[#B99A63] hover:text-white transition-colors underline underline-offset-4 whitespace-nowrap"
            >
              View Bag
            </button>
          )}
        </motion.div>
      )}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
