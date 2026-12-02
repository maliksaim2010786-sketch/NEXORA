import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Tag,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { LUXURY_EASE } from '../components/MotionSystem';
import { ProductVisual } from '../components/ProductVisual';
import { formatPKR, useStore } from '../context/StoreContext';
import type {
  CategoryId,
  CategoryItem,
  CollectionItem,
  NewsletterSubscriber,
  Order,
  OrderStatus,
  Product,
  PromoOffer,
  Review,
  SiteSettings,
} from '../types';

interface AdminCustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
}

interface AdminOverviewData {
  usesEnvPasscode: boolean;
  metrics: {
    totalSales: number;
    totalOrders: number;
    totalProducts: number;
    totalCustomers: number;
  };
  revenueSeries: { date: string; revenue: number; orders: number }[];
  products: Product[];
  orders: Order[];
  customers: AdminCustomerRow[];
  categories: CategoryItem[];
  collections: CollectionItem[];
  promoOffers: PromoOffer[];
  siteSettings: SiteSettings;
  subscribers: NewsletterSubscriber[];
  reviews: Review[];
}

type AdminTab =
  | 'overview'
  | 'products'
  | 'orders'
  | 'departments'
  | 'website'
  | 'marketing'
  | 'customers';

const ADMIN_PRODUCTS_PAGE_SIZE = 25;

export const AdminPage: React.FC = () => {
  const { adminToken, adminEmail, setAdminSession, navigate, refreshStorefront } =
    useStore();

  const [adminStatus, setAdminStatus] = useState<{
    isClaimed: boolean;
    usesEnvPasscode: boolean;
    adminEmailHint: string | null;
  } | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authenticating, setAuthenticating] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [adminBannerMsg, setAdminBannerMsg] = useState('');

  // Product management filters & editor
  const [prodQuery, setProdQuery] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState<string>('All');
  const [prodPage, setProdPage] = useState(1);
  const [editingProduct, setEditingProduct] = useState<
    (Partial<Product> & { sizesText?: string; detailsText?: string }) | null
  >(null);
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);

  // Website CMS form
  const [cmsForm, setCmsForm] = useState<SiteSettings | null>(null);
  const [savingCms, setSavingCms] = useState(false);

  // Departments & Collections forms
  const [editingCategory, setEditingCategory] =
    useState<Partial<CategoryItem> | null>(null);
  const [editingCollection, setEditingCollection] =
    useState<Partial<CollectionItem> | null>(null);

  // Marketing & Promos
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoTitle, setNewPromoTitle] = useState('');
  const [newPromoDiscount, setNewPromoDiscount] = useState(10);
  const [newPromoMin, setNewPromoMin] = useState(10000);

  // Security password rotation
  const [currPass, setCurrPass] = useState('');
  const [nextPass, setNextPass] = useState('');
  const [confirmNextPass, setConfirmNextPass] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((data) => {
        setAdminStatus(data);
        if (data.adminEmailHint) setEmail(data.adminEmailHint);
      })
      .catch(() => {});
  }, []);

  const loadOverview = useCallback(async () => {
    if (!adminToken) return;
    setLoadingData(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401 || res.status === 403) {
        setAdminSession(null, null);
        return;
      }
      const data = (await res.json()) as AdminOverviewData;
      setOverview(data);
      setCmsForm(data.siteSettings);
    } finally {
      setLoadingData(false);
    }
  }, [adminToken, setAdminSession]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    setProdPage(1);
  }, [prodQuery, prodCatFilter]);

  const filteredProducts = useMemo(() => {
    if (!overview) return [];
    let list = overview.products;
    if (prodCatFilter !== 'All') {
      list = list.filter((p) => p.category === prodCatFilter);
    }
    if (prodQuery.trim()) {
      const q = prodQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          (p.subCategory || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [overview, prodCatFilter, prodQuery]);

  const totalProdPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ADMIN_PRODUCTS_PAGE_SIZE)
  );
  const safeProdPage = Math.min(prodPage, totalProdPages);
  const paginatedProducts = useMemo(() => {
    const start = (safeProdPage - 1) * ADMIN_PRODUCTS_PAGE_SIZE;
    return filteredProducts.slice(start, start + ADMIN_PRODUCTS_PAGE_SIZE);
  }, [filteredProducts, safeProdPage]);

  const notify = (msg: string) => {
    setAdminBannerMsg(msg);
  };

  const handleLoginOrClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const isClaimFlow = adminStatus && !adminStatus.isClaimed;
    if (isClaimFlow && password !== confirmPassword) {
      setLoginError('Passwords do not match.');
      setShakeKey((k) => k + 1);
      return;
    }
    setAuthenticating(true);
    try {
      const endpoint = isClaimFlow ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          ...(email.trim() ? { email: email.trim() } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setPassword('');
      setConfirmPassword('');
      setAdminSession(data.token, data.admin.email);
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : 'Invalid administrator password.'
      );
      setShakeKey((k) => k + 1);
    } finally {
      setAuthenticating(false);
    }
  };

  const uploadImageFile = async (
    file: File,
    targetKey: string,
    onSuccess: (url: string) => void
  ) => {
    if (!adminToken) return;
    setUploadingTarget(targetKey);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      onSuccess(data.url);
      notify('Image uploaded to server.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not upload image.');
    } finally {
      setUploadingTarget(null);
    }
  };

  const openProductEditor = (p?: Product) => {
    if (p) {
      setEditingProduct({
        ...p,
        sizesText: (p.sizes || []).join(', '),
        detailsText: (p.details || []).join('\n'),
      });
    } else {
      setEditingProduct({
        name: '',
        brand: cmsForm?.brandName ? `${cmsForm.brandName} STUDIO` : 'NEXORA STUDIO',
        category: (overview?.categories[0]?.name || 'Clothing') as CategoryId,
        subCategory: '',
        price: 15000,
        stock: 15,
        description: '',
        imageUrl: '/src/assets/images/product_tailored_shirt_1796215218471.jpg',
        sizesText: 'S, M, L, XL',
        detailsText: 'Studio-inspected quality\nComplimentary signature packaging',
        isNewArrival: true,
        isFeatured: true,
      });
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !editingProduct) return;
    const isEdit = Boolean(editingProduct.id);
    const url = isEdit
      ? `/api/admin/products/${editingProduct.id}`
      : '/api/admin/products';
    const method = isEdit ? 'PATCH' : 'POST';

    const sizes = editingProduct.sizesText
      ? editingProduct.sizesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : editingProduct.sizes;

    const details = editingProduct.detailsText
      ? editingProduct.detailsText
          .split('\n')
          .map((d) => d.trim())
          .filter(Boolean)
      : editingProduct.details;

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        ...editingProduct,
        sizes,
        details,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Could not save product.');
      return;
    }
    setEditingProduct(null);
    notify(isEdit ? 'Product updated on live storefront.' : 'New product published.');
    await loadOverview();
    await refreshStorefront();
  };

  const handleDeleteProduct = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      notify('Product removed from catalog.');
      await loadOverview();
      await refreshStorefront();
    }
  };

  const handleOrderUpdate = async (
    orderId: string,
    payload: { status?: OrderStatus; paymentStatus?: Order['paymentStatus'] }
  ) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      notify('Order updated.');
      await loadOverview();
      await refreshStorefront();
    }
  };

  const handleSaveWebsiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !cmsForm) return;
    setSavingCms(true);
    try {
      const res = await fetch('/api/admin/website/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(cmsForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save changes.');
      notify('All website settings saved and live across storefront.');
      await loadOverview();
      await refreshStorefront();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSavingCms(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !editingCategory) return;
    const isEdit = Boolean(editingCategory.id);
    const url = isEdit
      ? `/api/admin/website/categories/${editingCategory.id}`
      : '/api/admin/website/categories';
    const res = await fetch(url, {
      method: isEdit ? 'PATCH' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(editingCategory),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Failed to save department.');
      return;
    }
    setEditingCategory(null);
    notify(isEdit ? 'Department updated.' : 'New department created.');
    await loadOverview();
    await refreshStorefront();
  };

  const handleDeleteCategory = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/website/categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      notify('Department deleted.');
      await loadOverview();
      await refreshStorefront();
    }
  };

  const handleSaveCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !editingCollection) return;
    const isEdit = Boolean(editingCollection.id);
    const url = isEdit
      ? `/api/admin/website/collections/${editingCollection.id}`
      : '/api/admin/website/collections';
    const res = await fetch(url, {
      method: isEdit ? 'PATCH' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(editingCollection),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Failed to save collection.');
      return;
    }
    setEditingCollection(null);
    notify(isEdit ? 'Collection updated.' : 'New collection added.');
    await loadOverview();
    await refreshStorefront();
  };

  const handleDeleteCollection = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/website/collections/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      notify('Collection deleted.');
      await loadOverview();
      await refreshStorefront();
    }
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/website/promos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        code: newPromoCode,
        title: newPromoTitle,
        discountPercent: newPromoDiscount,
        minOrderAmount: newPromoMin,
      }),
    });
    if (res.ok) {
      setNewPromoCode('');
      setNewPromoTitle('');
      notify('Promo code created.');
      await loadOverview();
      await refreshStorefront();
    }
  };

  const handleTogglePromo = async (id: string, active: boolean) => {
    if (!adminToken) return;
    await fetch(`/api/admin/website/promos/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ active }),
    });
    await loadOverview();
    await refreshStorefront();
  };

  const handleDeletePromo = async (id: string) => {
    if (!adminToken) return;
    await fetch(`/api/admin/website/promos/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    notify('Promo code deleted.');
    await loadOverview();
    await refreshStorefront();
  };

  const handleDeleteReview = async (id: string) => {
    if (!adminToken) return;
    await fetch(`/api/admin/reviews/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    notify('Review removed.');
    await loadOverview();
    await refreshStorefront();
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    if (nextPass !== confirmNextPass) {
      notify('New passwords do not match.');
      return;
    }
    setSavingPass(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          currentPassword: currPass,
          newPassword: nextPass,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update password.');
      setCurrPass('');
      setNextPass('');
      setConfirmNextPass('');
      notify('Studio password updated.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Password update failed.');
    } finally {
      setSavingPass(false);
    }
  };

  if (!adminToken) {
    const isClaimFlow = adminStatus && !adminStatus.isClaimed;
    return (
      <div className="min-h-screen bg-[#111111] text-white flex flex-col items-center justify-center px-5 py-12 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, rgba(185, 154, 99, 0.16) 0%, rgba(17, 17, 17, 0) 60%)',
          }}
        />

        <button
          type="button"
          onClick={() => navigate('home')}
          className="absolute top-7 left-7 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/60 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Storefront</span>
        </button>

        <motion.div
          key={shakeKey}
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={
            shakeKey > 0
              ? {
                  opacity: 1,
                  scale: 1,
                  y: 0,
                  x: [0, -10, 10, -7, 7, -4, 4, 0],
                }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: shakeKey > 0 ? 0.45 : 0.6, ease: LUXURY_EASE }}
          className="relative w-full max-w-md p-[1px] overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#B99A63]/60 via-white/15 to-[#B99A63]/40"
          />

          <div className="relative bg-[#161616] p-8 sm:p-10">
            <div className="text-center mb-8">
              <span className="font-display text-2xl font-semibold tracking-[0.26em] text-white">
                NEXORA
              </span>
              <p className="mt-2 text-[11px] uppercase tracking-[0.24em] text-[#B99A63]">
                {isClaimFlow ? 'First-Run Studio Setup' : 'Studio Backend Access'}
              </p>
              <p className="mt-3 text-xs text-white/60 leading-relaxed">
                {isClaimFlow
                  ? 'Set your Studio Admin Password to unlock full control over products, departments, homepage banners, pages, and orders.'
                  : 'Enter your administrator password to manage the entire storefront.'}
              </p>
            </div>

            <form onSubmit={handleLoginOrClaim} className="space-y-5">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-white/60 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={isClaimFlow ? 8 : 1}
                    autoFocus
                    placeholder="Enter studio password"
                    className="w-full px-4 py-3.5 pr-11 bg-[#111111] border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#B99A63] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/50 hover:text-white transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {isClaimFlow && (
                <>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-white/60 mb-2">
                      Confirm Password
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={8}
                      placeholder="Repeat studio password"
                      className="w-full px-4 py-3.5 bg-[#111111] border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#B99A63]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] text-white/60 mb-2">
                      Owner Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="studio@nexora.pk"
                      className="w-full px-4 py-3.5 bg-[#111111] border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#B99A63] transition-colors"
                    />
                  </div>
                </>
              )}

              {adminStatus?.usesEnvPasscode && (
                <p className="text-[11px] text-[#B99A63] text-center">
                  Server ADMIN_PASSCODE active
                </p>
              )}

              {loginError && (
                <p className="text-xs text-rose-400 text-center">{loginError}</p>
              )}

              <button
                type="submit"
                disabled={authenticating}
                className="group relative w-full py-4 overflow-hidden bg-gradient-to-r from-[#B99A63] via-[#D1B581] to-[#B99A63] bg-[length:200%_100%] hover:bg-right text-[#111111] text-xs font-semibold uppercase tracking-[0.22em] transition-all duration-500 inline-flex items-center justify-center gap-2.5"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-white/30 -translate-x-full group-hover:translate-x-[500%] transition-transform duration-700 skew-x-[-20deg]"
                />
                {authenticating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>AUTHENTICATING...</span>
                  </>
                ) : (
                  <span>
                    {isClaimFlow ? 'ACTIVATE & ENTER STUDIO' : 'UNLOCK BACKEND'}
                  </span>
                )}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45, ease: LUXURY_EASE }}
      className="min-h-screen bg-[#F5F5F3] text-[#171717] flex flex-col lg:flex-row"
    >
      <aside className="w-full lg:w-64 bg-[#111111] text-white flex flex-col justify-between p-6 shrink-0">
        <div>
          <div className="pb-6 border-b border-white/10">
            <span className="font-display text-lg font-semibold tracking-[0.22em]">
              {cmsForm?.brandName || 'NEXORA'}
            </span>
            <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#B99A63]">
              Full Website CMS
            </p>
          </div>

          <nav className="mt-6 space-y-1.5">
            {(
              [
                ['overview', 'Overview', LayoutDashboard],
                ['products', 'Products (180+)', Package],
                ['orders', 'Orders', ShoppingCart],
                ['departments', 'Departments & Edits', Layers],
                ['website', 'Website Pages', Globe],
                ['marketing', 'Promos & Reviews', Tag],
                ['customers', 'Clients & Security', Users],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`w-full px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.14em] flex items-center gap-3 transition-colors ${
                  tab === key
                    ? 'bg-[#B99A63] text-[#111111]'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 space-y-3 text-xs">
          <p className="text-white/50 truncate">{adminEmail}</p>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="w-full py-2.5 px-3 border border-white/20 text-white/85 hover:text-white text-left flex items-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Live Store</span>
          </button>
          <button
            type="button"
            onClick={() => setAdminSession(null, null)}
            className="w-full py-2.5 px-3 text-white/60 hover:text-white text-left flex items-center gap-2"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock Studio</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 sm:p-10 overflow-x-auto">
        {adminBannerMsg && (
          <div className="mb-6 px-4 py-3 bg-[#111111] text-white text-xs flex items-center justify-between">
            <span>{adminBannerMsg}</span>
            <button
              type="button"
              onClick={() => setAdminBannerMsg('')}
              className="text-[#B99A63] uppercase tracking-[0.14em] ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {loadingData && !overview ? (
          <div className="py-20 text-center text-sm text-[#858585]">
            Loading studio workspace...
          </div>
        ) : overview ? (
          <>
            {/* =====================================================
                1. OVERVIEW
            ===================================================== */}
            {tab === 'overview' && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-semibold text-[#111111]">
                      Studio Control Overview
                    </h1>
                    <p className="text-sm text-[#858585]">
                      Manage every section, product, department, price, and order across your storefront.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setTab('website')}
                      className="px-4 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.14em]"
                    >
                      Edit Website Text &amp; Images
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTab('products');
                        openProductEditor();
                      }}
                      className="px-4 py-2.5 border border-[#111111] text-[#111111] text-xs font-semibold uppercase tracking-[0.14em]"
                    >
                      + Add Product
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                  <div className="bg-white p-6 border border-[#E5E5E0]">
                    <p className="text-xs uppercase tracking-[0.16em] text-[#858585]">
                      Total Sales
                    </p>
                    <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-[#111111]">
                      {formatPKR(overview.metrics.totalSales)}
                    </p>
                  </div>
                  <div className="bg-white p-6 border border-[#E5E5E0]">
                    <p className="text-xs uppercase tracking-[0.16em] text-[#858585]">
                      Total Orders
                    </p>
                    <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-[#111111]">
                      {overview.metrics.totalOrders}
                    </p>
                  </div>
                  <div className="bg-white p-6 border border-[#E5E5E0]">
                    <p className="text-xs uppercase tracking-[0.16em] text-[#858585]">
                      Active Catalog
                    </p>
                    <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-[#111111]">
                      {overview.metrics.totalProducts} Pieces
                    </p>
                  </div>
                  <div className="bg-white p-6 border border-[#E5E5E0]">
                    <p className="text-xs uppercase tracking-[0.16em] text-[#858585]">
                      Departments &amp; Edits
                    </p>
                    <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-[#111111]">
                      {overview.categories.length} / {overview.collections.length}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 bg-white p-6 border border-[#E5E5E0]">
                    <h2 className="font-display text-base font-semibold mb-4">
                      Recent Orders
                    </h2>
                    {overview.orders.length === 0 ? (
                      <p className="text-sm text-[#858585]">
                        No orders recorded yet. Orders placed at checkout appear here immediately.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-[#E5E5E0] text-[#858585] uppercase">
                            <tr>
                              <th className="py-2.5 pr-4">Order</th>
                              <th className="py-2.5 pr-4">Client</th>
                              <th className="py-2.5 pr-4">Status</th>
                              <th className="py-2.5 text-right">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E5E5E0]">
                            {overview.orders.slice(0, 6).map((o) => (
                              <tr key={o.id}>
                                <td className="py-3 pr-4 font-mono-tabular font-medium">
                                  {o.orderNumber}
                                </td>
                                <td className="py-3 pr-4">{o.customerName}</td>
                                <td className="py-3 pr-4">{o.status}</td>
                                <td className="py-3 text-right tabular-nums font-medium">
                                  {formatPKR(o.total)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 bg-white p-6 border border-[#E5E5E0]">
                    <h2 className="font-display text-base font-semibold mb-4">
                      Revenue Statistics
                    </h2>
                    {overview.revenueSeries.length === 0 ? (
                      <p className="text-sm text-[#858585]">
                        Revenue breakdown populates after the first confirmed order.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {overview.revenueSeries.map((row) => (
                          <div key={row.date} className="space-y-1 text-xs">
                            <div className="flex justify-between">
                              <span className="font-mono-tabular text-[#858585]">
                                {row.date}
                              </span>
                              <span className="tabular-nums font-semibold">
                                {formatPKR(row.revenue)} ({row.orders})
                              </span>
                            </div>
                            <div className="h-2 bg-[#F5F5F3]">
                              <div
                                className="h-full bg-[#B99A63]"
                                style={{
                                  width: `${Math.min(
                                    100,
                                    (row.revenue /
                                      Math.max(1, overview.metrics.totalSales)) *
                                      100
                                  )}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* =====================================================
                2. PRODUCTS CMS (SEARCH + FILTER + PAGINATION + FULL EDIT)
            ===================================================== */}
            {tab === 'products' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-semibold text-[#111111]">
                      Product Catalog Manager
                    </h1>
                    <p className="text-sm text-[#858585]">
                      Search, edit, price, restock, or publish new pieces across any department.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openProductEditor()}
                    className="px-5 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Product</span>
                  </button>
                </div>

                {editingProduct && (
                  <form
                    onSubmit={handleSaveProduct}
                    className="bg-white p-6 sm:p-8 border border-[#E5E5E0] grid grid-cols-1 md:grid-cols-12 gap-4"
                  >
                    <h2 className="md:col-span-12 font-display text-lg font-semibold">
                      {editingProduct.id ? `Edit: ${editingProduct.name}` : 'Add New Product'}
                    </h2>

                    <div className="md:col-span-5">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Product Name
                      </label>
                      <input
                        type="text"
                        value={editingProduct.name || ''}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, name: e.target.value })
                        }
                        required
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Brand
                      </label>
                      <input
                        type="text"
                        value={editingProduct.brand || ''}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, brand: e.target.value })
                        }
                        required
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Department
                      </label>
                      <select
                        value={editingProduct.category || 'Clothing'}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            category: e.target.value as CategoryId,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm bg-white"
                      >
                        {overview.categories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Sub-Category
                      </label>
                      <input
                        type="text"
                        value={editingProduct.subCategory || ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            subCategory: e.target.value,
                          })
                        }
                        placeholder="e.g. Sneakers"
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Price (PKR)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={editingProduct.price || 0}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            price: Number(e.target.value),
                          })
                        }
                        required
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm tabular-nums"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Original Price (Strike)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={editingProduct.originalPrice || ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            originalPrice: e.target.value
                              ? Number(e.target.value)
                              : undefined,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm tabular-nums"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Discount Label
                      </label>
                      <input
                        type="text"
                        value={editingProduct.discountLabel || ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            discountLabel: e.target.value,
                          })
                        }
                        placeholder="Save 15%"
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Stock Qty
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={editingProduct.stock ?? 0}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            stock: Number(e.target.value),
                          })
                        }
                        required
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm tabular-nums"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Collection
                      </label>
                      <select
                        value={editingProduct.collectionId || ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            collectionId: e.target.value || undefined,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm bg-white"
                      >
                        <option value="">None</option>
                        {overview.collections.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-8">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Image URL or Upload
                      </label>
                      <input
                        type="text"
                        value={editingProduct.imageUrl || ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            imageUrl: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>

                    <div className="md:col-span-4 flex items-end">
                      <label className="w-full py-2.5 px-4 bg-[#F5F5F3] border border-[#E5E5E0] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer inline-flex items-center justify-center gap-2 hover:bg-[#E5E5E0]">
                        <Upload className="w-4 h-4" />
                        <span>
                          {uploadingTarget === 'product'
                            ? 'Uploading...'
                            : 'Upload Image'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              uploadImageFile(f, 'product', (url) =>
                                setEditingProduct((prev) =>
                                  prev ? { ...prev, imageUrl: url } : prev
                                )
                              );
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="md:col-span-6">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Sizes (comma separated)
                      </label>
                      <input
                        type="text"
                        value={editingProduct.sizesText || ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            sizesText: e.target.value,
                          })
                        }
                        placeholder="S, M, L, XL or EU 40, EU 41, EU 42"
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>

                    <div className="md:col-span-6">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        SKU
                      </label>
                      <input
                        type="text"
                        value={editingProduct.sku || ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            sku: e.target.value,
                          })
                        }
                        placeholder="Auto-generated if blank"
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>

                    <div className="md:col-span-6">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        value={editingProduct.description || ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            description: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>

                    <div className="md:col-span-6">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Specifications (one per line)
                      </label>
                      <textarea
                        rows={3}
                        value={editingProduct.detailsText || ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            detailsText: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>

                    <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-4 pt-2">
                      <div className="flex items-center gap-5 text-xs">
                        <label className="inline-flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={Boolean(editingProduct.isFeatured)}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                isFeatured: e.target.checked,
                              })
                            }
                          />
                          <span>Featured on Homepage</span>
                        </label>
                        <label className="inline-flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={Boolean(editingProduct.isNewArrival)}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                isNewArrival: e.target.checked,
                              })
                            }
                          />
                          <span>New Arrival</span>
                        </label>
                      </div>

                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(null)}
                          className="px-5 py-2.5 border border-[#E5E5E0] text-xs uppercase tracking-[0.14em]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-6 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.14em]"
                        >
                          Save Product
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                {/* Product Search + Department Filter Bar */}
                <div className="bg-white p-4 border border-[#E5E5E0] flex flex-wrap items-center justify-between gap-3">
                  <div className="relative flex-1 min-w-[220px] max-w-md">
                    <Search className="w-4 h-4 text-[#858585] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={prodQuery}
                      onChange={(e) => setProdQuery(e.target.value)}
                      placeholder="Search by product name, SKU, or sub-category..."
                      className="w-full pl-9 pr-3 py-2 border border-[#E5E5E0] text-xs focus:outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <select
                      value={prodCatFilter}
                      onChange={(e) => setProdCatFilter(e.target.value)}
                      aria-label="Filter admin products by department"
                      className="px-3 py-2 border border-[#E5E5E0] text-xs bg-white"
                    >
                      <option value="All">All Departments ({overview.products.length})</option>
                      {overview.categories.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <span className="text-xs text-[#858585] tabular-nums whitespace-nowrap">
                      {filteredProducts.length} matches
                    </span>
                  </div>
                </div>

                <div className="bg-white border border-[#E5E5E0] overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E5E5E0] text-[#858585] uppercase bg-[#F5F5F3]">
                      <tr>
                        <th className="py-3 px-4">Product</th>
                        <th className="py-3 px-4">Department</th>
                        <th className="py-3 px-4">Price</th>
                        <th className="py-3 px-4">Stock</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E0]">
                      {paginatedProducts.map((p) => (
                        <tr key={p.id}>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 shrink-0">
                                <ProductVisual imageUrl={p.imageUrl} alt={p.name} />
                              </div>
                              <div>
                                <p className="font-semibold text-[#111111]">
                                  {p.name}
                                </p>
                                <p className="text-[11px] text-[#858585]">
                                  {p.sku}
                                  {p.subCategory ? ` · ${p.subCategory}` : ''}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">{p.category}</td>
                          <td className="py-3 px-4 tabular-nums font-medium">
                            {formatPKR(p.price)}
                          </td>
                          <td className="py-3 px-4 tabular-nums">{p.stock}</td>
                          <td className="py-3 px-4 text-right space-x-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openProductEditor(p)}
                              className="text-[#111111] underline underline-offset-4 hover:text-[#B99A63]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p.id)}
                              aria-label={`Delete ${p.name}`}
                              className="text-[#858585] hover:text-rose-600 inline-flex align-middle"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {totalProdPages > 1 && (
                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      disabled={safeProdPage <= 1}
                      onClick={() => setProdPage((p) => Math.max(1, p - 1))}
                      className="px-3.5 py-2 bg-white border border-[#E5E5E0] disabled:opacity-40 inline-flex items-center gap-1"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Prev</span>
                    </button>
                    <span className="text-[#858585] tabular-nums">
                      Page {safeProdPage} of {totalProdPages}
                    </span>
                    <button
                      type="button"
                      disabled={safeProdPage >= totalProdPages}
                      onClick={() =>
                        setProdPage((p) => Math.min(totalProdPages, p + 1))
                      }
                      className="px-3.5 py-2 bg-white border border-[#E5E5E0] disabled:opacity-40 inline-flex items-center gap-1"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* =====================================================
                3. ORDERS MANAGEMENT
            ===================================================== */}
            {tab === 'orders' && (
              <div className="space-y-6">
                <h1 className="font-display text-2xl font-semibold text-[#111111]">
                  Order &amp; Payment Fulfillment
                </h1>
                <div className="bg-white border border-[#E5E5E0] overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E5E5E0] text-[#858585] uppercase bg-[#F5F5F3]">
                      <tr>
                        <th className="py-3 px-4">Order</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">City</th>
                        <th className="py-3 px-4">Payment Verification</th>
                        <th className="py-3 px-4">Total</th>
                        <th className="py-3 px-4">Fulfillment Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E0]">
                      {overview.orders.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="py-10 text-center text-[#858585]"
                          >
                            No orders placed yet.
                          </td>
                        </tr>
                      ) : (
                        overview.orders.map((o) => (
                          <tr key={o.id}>
                            <td className="py-3.5 px-4 font-mono-tabular font-semibold">
                              <p>{o.orderNumber}</p>
                              <p className="text-[11px] font-sans font-normal text-[#858585]">
                                {o.items.length} items
                              </p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-medium text-[#111111]">
                                {o.customerName}
                              </p>
                              <p className="text-[11px] text-[#858585]">
                                {o.customerPhone}
                              </p>
                            </td>
                            <td className="py-3.5 px-4">{o.shippingAddress.city}</td>
                            <td className="py-3.5 px-4 space-y-1">
                              <p className="uppercase text-[11px] text-[#858585]">
                                {o.paymentMethod === 'cod'
                                  ? 'Cash on Delivery'
                                  : `IBFT · ${o.paymentReference || '-'}`}
                              </p>
                              <select
                                value={o.paymentStatus}
                                onChange={(e) =>
                                  handleOrderUpdate(o.id, {
                                    paymentStatus: e.target
                                      .value as Order['paymentStatus'],
                                  })
                                }
                                className="px-2 py-1 border border-[#E5E5E0] bg-white text-[11px]"
                              >
                                <option value="cod_pending">COD Pending</option>
                                <option value="awaiting_bank_verification">
                                  Awaiting Bank Verification
                                </option>
                                <option value="verified">Payment Verified</option>
                              </select>
                            </td>
                            <td className="py-3.5 px-4 tabular-nums font-semibold">
                              {formatPKR(o.total)}
                            </td>
                            <td className="py-3.5 px-4">
                              <select
                                value={o.status}
                                onChange={(e) =>
                                  handleOrderUpdate(o.id, {
                                    status: e.target.value as OrderStatus,
                                  })
                                }
                                className="px-2.5 py-1.5 border border-[#E5E5E0] bg-white text-xs"
                              >
                                {(
                                  [
                                    'Pending',
                                    'Processing',
                                    'Shipped',
                                    'Delivered',
                                    'Cancelled',
                                  ] as const
                                ).map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* =====================================================
                4. DEPARTMENTS & COLLECTIONS CMS (FULL CRUD)
            ===================================================== */}
            {tab === 'departments' && (
              <div className="space-y-10">
                {/* Departments Editor */}
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="font-display text-2xl font-semibold text-[#111111]">
                        Departments &amp; Categories
                      </h1>
                      <p className="text-sm text-[#858585]">
                        Edit category titles, headlines, imagery, or launch new departments.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingCategory({
                          name: '' as CategoryId,
                          headline: '',
                          subtitle: '',
                          description: '',
                          imageUrl:
                            '/src/assets/images/product_tailored_shirt_1796215218471.jpg',
                          featured: true,
                        })
                      }
                      className="px-5 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.15em] inline-flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Department</span>
                    </button>
                  </div>

                  {editingCategory && (
                    <form
                      onSubmit={handleSaveCategory}
                      className="bg-white p-6 border border-[#E5E5E0] grid grid-cols-1 md:grid-cols-12 gap-4"
                    >
                      <h2 className="md:col-span-12 font-display text-base font-semibold">
                        {editingCategory.id
                          ? `Edit Department: ${editingCategory.name}`
                          : 'New Department'}
                      </h2>
                      <div className="md:col-span-4">
                        <label className="block text-xs uppercase text-[#858585] mb-1">
                          Department Name
                        </label>
                        <input
                          type="text"
                          required
                          value={editingCategory.name || ''}
                          onChange={(e) =>
                            setEditingCategory({
                              ...editingCategory,
                              name: e.target.value as CategoryId,
                            })
                          }
                          className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                        />
                      </div>
                      <div className="md:col-span-4">
                        <label className="block text-xs uppercase text-[#858585] mb-1">
                          Banner Headline
                        </label>
                        <input
                          type="text"
                          value={editingCategory.headline || ''}
                          onChange={(e) =>
                            setEditingCategory({
                              ...editingCategory,
                              headline: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                        />
                      </div>
                      <div className="md:col-span-4">
                        <label className="block text-xs uppercase text-[#858585] mb-1">
                          Short Subtitle
                        </label>
                        <input
                          type="text"
                          value={editingCategory.subtitle || ''}
                          onChange={(e) =>
                            setEditingCategory({
                              ...editingCategory,
                              subtitle: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                        />
                      </div>
                      <div className="md:col-span-8">
                        <label className="block text-xs uppercase text-[#858585] mb-1">
                          Image URL or Upload
                        </label>
                        <input
                          type="text"
                          value={editingCategory.imageUrl || ''}
                          onChange={(e) =>
                            setEditingCategory({
                              ...editingCategory,
                              imageUrl: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                        />
                      </div>
                      <div className="md:col-span-4 flex items-end">
                        <label className="w-full py-2.5 px-4 bg-[#F5F5F3] border border-[#E5E5E0] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer inline-flex items-center justify-center gap-2 hover:bg-[#E5E5E0]">
                          <Upload className="w-4 h-4" />
                          <span>
                            {uploadingTarget === 'category'
                              ? 'Uploading...'
                              : 'Upload Photo'}
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                uploadImageFile(f, 'category', (url) =>
                                  setEditingCategory((prev) =>
                                    prev ? { ...prev, imageUrl: url } : prev
                                  )
                                );
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <div className="md:col-span-12">
                        <label className="block text-xs uppercase text-[#858585] mb-1">
                          Editorial Description
                        </label>
                        <textarea
                          rows={2}
                          value={editingCategory.description || ''}
                          onChange={(e) =>
                            setEditingCategory({
                              ...editingCategory,
                              description: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                        />
                      </div>
                      <div className="md:col-span-12 flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => setEditingCategory(null)}
                          className="px-5 py-2.5 border border-[#E5E5E0] text-xs uppercase"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-6 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase"
                        >
                          Save Department
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {overview.categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="bg-white border border-[#E5E5E0] overflow-hidden flex flex-col justify-between"
                      >
                        <ProductVisual
                          imageUrl={cat.imageUrl}
                          alt={cat.name}
                          aspect="16/9"
                        />
                        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                          <div>
                            <h3 className="font-display text-base font-semibold text-[#111111]">
                              {cat.name}
                            </h3>
                            <p className="text-xs text-[#858585] mt-1">
                              {cat.subtitle}
                            </p>
                          </div>
                          <div className="flex items-center justify-between pt-3 border-t border-[#E5E5E0] text-xs">
                            <button
                              type="button"
                              onClick={() => setEditingCategory(cat)}
                              className="font-semibold text-[#111111] underline underline-offset-4 hover:text-[#B99A63]"
                            >
                              Edit Department
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="text-[#858585] hover:text-rose-600"
                              aria-label={`Delete ${cat.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Collections Editor */}
                <div className="pt-8 border-t border-[#E5E5E0] space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-xl font-semibold text-[#111111]">
                        Curated Collections
                      </h2>
                      <p className="text-sm text-[#858585]">
                        Edit seasonal editorial capsules featured across the storefront.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingCollection({
                          title: '',
                          subtitle: '',
                          description: '',
                          accentNote: 'Limited Run',
                          imageUrl:
                            '/src/assets/images/product_leather_jacket_1796215218925.jpg',
                        })
                      }
                      className="px-5 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.15em] inline-flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Collection</span>
                    </button>
                  </div>

                  {editingCollection && (
                    <form
                      onSubmit={handleSaveCollection}
                      className="bg-white p-6 border border-[#E5E5E0] grid grid-cols-1 md:grid-cols-12 gap-4"
                    >
                      <div className="md:col-span-4">
                        <label className="block text-xs uppercase text-[#858585] mb-1">
                          Collection Title
                        </label>
                        <input
                          type="text"
                          required
                          value={editingCollection.title || ''}
                          onChange={(e) =>
                            setEditingCollection({
                              ...editingCollection,
                              title: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                        />
                      </div>
                      <div className="md:col-span-4">
                        <label className="block text-xs uppercase text-[#858585] mb-1">
                          Subtitle
                        </label>
                        <input
                          type="text"
                          value={editingCollection.subtitle || ''}
                          onChange={(e) =>
                            setEditingCollection({
                              ...editingCollection,
                              subtitle: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                        />
                      </div>
                      <div className="md:col-span-4">
                        <label className="block text-xs uppercase text-[#858585] mb-1">
                          Accent Note
                        </label>
                        <input
                          type="text"
                          value={editingCollection.accentNote || ''}
                          onChange={(e) =>
                            setEditingCollection({
                              ...editingCollection,
                              accentNote: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                        />
                      </div>
                      <div className="md:col-span-8">
                        <label className="block text-xs uppercase text-[#858585] mb-1">
                          Banner Image URL or Upload
                        </label>
                        <input
                          type="text"
                          value={editingCollection.imageUrl || ''}
                          onChange={(e) =>
                            setEditingCollection({
                              ...editingCollection,
                              imageUrl: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                        />
                      </div>
                      <div className="md:col-span-4 flex items-end">
                        <label className="w-full py-2.5 px-4 bg-[#F5F5F3] border border-[#E5E5E0] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer inline-flex items-center justify-center gap-2 hover:bg-[#E5E5E0]">
                          <Upload className="w-4 h-4" />
                          <span>
                            {uploadingTarget === 'collection'
                              ? 'Uploading...'
                              : 'Upload Photo'}
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                uploadImageFile(f, 'collection', (url) =>
                                  setEditingCollection((prev) =>
                                    prev ? { ...prev, imageUrl: url } : prev
                                  )
                                );
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <div className="md:col-span-12">
                        <label className="block text-xs uppercase text-[#858585] mb-1">
                          Description
                        </label>
                        <textarea
                          rows={2}
                          value={editingCollection.description || ''}
                          onChange={(e) =>
                            setEditingCollection({
                              ...editingCollection,
                              description: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                        />
                      </div>
                      <div className="md:col-span-12 flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => setEditingCollection(null)}
                          className="px-5 py-2.5 border border-[#E5E5E0] text-xs uppercase"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-6 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase"
                        >
                          Save Collection
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {overview.collections.map((col) => (
                      <div
                        key={col.id}
                        className="bg-white border border-[#E5E5E0] overflow-hidden flex flex-col justify-between"
                      >
                        <ProductVisual
                          imageUrl={col.imageUrl}
                          alt={col.title}
                          aspect="16/9"
                        />
                        <div className="p-5 space-y-3">
                          <span className="text-[11px] uppercase tracking-[0.16em] text-[#B99A63]">
                            {col.accentNote}
                          </span>
                          <h3 className="font-display text-base font-semibold text-[#111111]">
                            {col.title}
                          </h3>
                          <p className="text-xs text-[#858585]">{col.subtitle}</p>
                          <div className="flex items-center justify-between pt-3 border-t border-[#E5E5E0] text-xs">
                            <button
                              type="button"
                              onClick={() => setEditingCollection(col)}
                              className="font-semibold text-[#111111] underline underline-offset-4 hover:text-[#B99A63]"
                            >
                              Edit Collection
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCollection(col.id)}
                              className="text-[#858585] hover:text-rose-600"
                              aria-label={`Delete ${col.title}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* =====================================================
                5. FULL WEBSITE PAGES & IDENTITY CMS
            ===================================================== */}
            {tab === 'website' && cmsForm && (
              <form onSubmit={handleSaveWebsiteSettings} className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-semibold text-[#111111]">
                      Entire Website Content &amp; Visual CMS
                    </h1>
                    <p className="text-sm text-[#858585]">
                      Edit brand identity, homepage hero &amp; sections, About page, Footer, shipping fees, and bank info.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={savingCms}
                    className="px-6 py-3 bg-[#111111] hover:bg-[#B99A63] text-white text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
                  >
                    {savingCms ? 'Saving...' : 'Publish All Website Changes'}
                  </button>
                </div>

                {/* Card 1: Brand Identity & Top Announcement */}
                <section className="bg-white p-6 border border-[#E5E5E0] space-y-4">
                  <h2 className="font-display text-base font-semibold border-b border-[#E5E5E0] pb-3">
                    1. Brand Identity, Intro &amp; Announcement Bar
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Brand Name (Logo)
                      </label>
                      <input
                        type="text"
                        value={cmsForm.brandName}
                        onChange={(e) =>
                          setCmsForm({ ...cmsForm, brandName: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Brand Tagline
                      </label>
                      <input
                        type="text"
                        value={cmsForm.tagline}
                        onChange={(e) =>
                          setCmsForm({ ...cmsForm, tagline: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Top Announcement Strip Text
                      </label>
                      <input
                        type="text"
                        value={cmsForm.promoBannerText}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            promoBannerText: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-6 pt-1 text-xs">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={cmsForm.promoBannerActive}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            promoBannerActive: e.target.checked,
                          })
                        }
                      />
                      <span>Show Top Announcement Banner</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={cmsForm.introEnabled}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            introEnabled: e.target.checked,
                          })
                        }
                      />
                      <span>Enable Cinematic Intro Animation</span>
                    </label>
                  </div>
                </section>

                {/* Card 2: Homepage Hero */}
                <section className="bg-white p-6 border border-[#E5E5E0] space-y-4">
                  <h2 className="font-display text-base font-semibold border-b border-[#E5E5E0] pb-3">
                    2. Homepage Hero Section
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-6">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Hero Heading
                      </label>
                      <input
                        type="text"
                        value={cmsForm.heroHeading}
                        onChange={(e) =>
                          setCmsForm({ ...cmsForm, heroHeading: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Primary CTA Label
                      </label>
                      <input
                        type="text"
                        value={cmsForm.heroPrimaryCta}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            heroPrimaryCta: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Secondary CTA Label
                      </label>
                      <input
                        type="text"
                        value={cmsForm.heroSecondaryCta}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            heroSecondaryCta: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div className="md:col-span-12">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Hero Description
                      </label>
                      <textarea
                        rows={2}
                        value={cmsForm.heroDescription}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            heroDescription: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div className="md:col-span-8">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Hero Campaign Photo URL
                      </label>
                      <input
                        type="text"
                        value={cmsForm.heroImageUrl}
                        onChange={(e) =>
                          setCmsForm({ ...cmsForm, heroImageUrl: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div className="md:col-span-4 flex items-end">
                      <label className="w-full py-2.5 px-4 bg-[#F5F5F3] border border-[#E5E5E0] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer inline-flex items-center justify-center gap-2 hover:bg-[#E5E5E0]">
                        <Upload className="w-4 h-4" />
                        <span>
                          {uploadingTarget === 'hero'
                            ? 'Uploading...'
                            : 'Upload Hero Image'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              uploadImageFile(f, 'hero', (url) =>
                                setCmsForm((prev) =>
                                  prev ? { ...prev, heroImageUrl: url } : prev
                                )
                              );
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </section>

                {/* Card 3: Homepage Sections & Philosophy */}
                <section className="bg-white p-6 border border-[#E5E5E0] space-y-4">
                  <h2 className="font-display text-base font-semibold border-b border-[#E5E5E0] pb-3">
                    3. Homepage Sections &amp; Editorial Split
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Departments Heading
                      </label>
                      <input
                        type="text"
                        value={cmsForm.categoriesHeading}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            categoriesHeading: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Featured Trending Heading
                      </label>
                      <input
                        type="text"
                        value={cmsForm.featuredHeading}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            featuredHeading: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Seasonal Direction Heading
                      </label>
                      <input
                        type="text"
                        value={cmsForm.editorialHeading}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            editorialHeading: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Philosophy Banner Heading
                      </label>
                      <input
                        type="text"
                        value={cmsForm.philosophyHeading}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            philosophyHeading: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Seasonal Direction Description
                      </label>
                      <textarea
                        rows={2}
                        value={cmsForm.editorialDescription}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            editorialDescription: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Philosophy Image URL
                      </label>
                      <input
                        type="text"
                        value={cmsForm.philosophyImageUrl}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            philosophyImageUrl: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div className="flex items-end">
                      <label className="w-full py-2.5 px-4 bg-[#F5F5F3] border border-[#E5E5E0] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer inline-flex items-center justify-center gap-2 hover:bg-[#E5E5E0]">
                        <Upload className="w-4 h-4" />
                        <span>
                          {uploadingTarget === 'philosophy'
                            ? 'Uploading...'
                            : 'Upload Philosophy Image'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              uploadImageFile(f, 'philosophy', (url) =>
                                setCmsForm((prev) =>
                                  prev ? { ...prev, philosophyImageUrl: url } : prev
                                )
                              );
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Reviews Section Heading
                      </label>
                      <input
                        type="text"
                        value={cmsForm.reviewsHeading}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            reviewsHeading: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Newsletter Heading
                      </label>
                      <input
                        type="text"
                        value={cmsForm.newsletterHeading}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            newsletterHeading: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Newsletter Description
                      </label>
                      <input
                        type="text"
                        value={cmsForm.newsletterDescription}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            newsletterDescription: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                  </div>
                </section>

                {/* Card 4: About Page Editor */}
                <section className="bg-white p-6 border border-[#E5E5E0] space-y-4">
                  <h2 className="font-display text-base font-semibold border-b border-[#E5E5E0] pb-3">
                    4. About Page Content
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        About Kicker
                      </label>
                      <input
                        type="text"
                        value={cmsForm.aboutHeroKicker}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            aboutHeroKicker: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        About Hero Heading
                      </label>
                      <input
                        type="text"
                        value={cmsForm.aboutHeroHeading}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            aboutHeroHeading: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        About Intro Paragraph
                      </label>
                      <textarea
                        rows={2}
                        value={cmsForm.aboutIntroText}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            aboutIntroText: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        About Photo URL
                      </label>
                      <input
                        type="text"
                        value={cmsForm.aboutImageUrl}
                        onChange={(e) =>
                          setCmsForm({ ...cmsForm, aboutImageUrl: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div className="flex items-end">
                      <label className="w-full py-2.5 px-4 bg-[#F5F5F3] border border-[#E5E5E0] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer inline-flex items-center justify-center gap-2 hover:bg-[#E5E5E0]">
                        <Upload className="w-4 h-4" />
                        <span>
                          {uploadingTarget === 'about'
                            ? 'Uploading...'
                            : 'Upload About Photo'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              uploadImageFile(f, 'about', (url) =>
                                setCmsForm((prev) =>
                                  prev ? { ...prev, aboutImageUrl: url } : prev
                                )
                              );
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Mission Title
                      </label>
                      <input
                        type="text"
                        value={cmsForm.aboutMissionTitle}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            aboutMissionTitle: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Vision Title
                      </label>
                      <input
                        type="text"
                        value={cmsForm.aboutVisionTitle}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            aboutVisionTitle: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Mission Text
                      </label>
                      <textarea
                        rows={2}
                        value={cmsForm.aboutMissionText}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            aboutMissionText: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Vision Text
                      </label>
                      <textarea
                        rows={2}
                        value={cmsForm.aboutVisionText}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            aboutVisionText: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Quality Title
                      </label>
                      <input
                        type="text"
                        value={cmsForm.aboutQualityTitle}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            aboutQualityTitle: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        About Bottom CTA Heading
                      </label>
                      <input
                        type="text"
                        value={cmsForm.aboutCtaHeading}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            aboutCtaHeading: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Quality Commitment Text
                      </label>
                      <textarea
                        rows={2}
                        value={cmsForm.aboutQualityText}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            aboutQualityText: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                  </div>
                </section>

                {/* Card 5: Footer, Shipping & Checkout Payment */}
                <section className="bg-white p-6 border border-[#E5E5E0] space-y-4">
                  <h2 className="font-display text-base font-semibold border-b border-[#E5E5E0] pb-3">
                    5. Footer, Delivery Fees &amp; Bank IBFT Account
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-3">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Footer Brand Summary
                      </label>
                      <textarea
                        rows={2}
                        value={cmsForm.footerBio}
                        onChange={(e) =>
                          setCmsForm({ ...cmsForm, footerBio: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Concierge Email
                      </label>
                      <input
                        type="text"
                        value={cmsForm.conciergeEmail}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            conciergeEmail: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Studio Locations Line
                      </label>
                      <input
                        type="text"
                        value={cmsForm.studioLocations}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            studioLocations: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Free Shipping Above (PKR)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={cmsForm.freeShippingThreshold}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            freeShippingThreshold: Number(e.target.value),
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Standard Courier Fee (PKR)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={cmsForm.standardShippingFee}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            standardShippingFee: Number(e.target.value),
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Express Courier Fee (PKR)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={cmsForm.expressShippingFee}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            expressShippingFee: Number(e.target.value),
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm tabular-nums"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-xs uppercase text-[#858585] mb-1">
                        Bank Transfer / IBFT Account Details
                      </label>
                      <input
                        type="text"
                        value={cmsForm.bankAccountDetails}
                        onChange={(e) =>
                          setCmsForm({
                            ...cmsForm,
                            bankAccountDetails: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                      />
                    </div>
                  </div>
                </section>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingCms}
                    className="px-7 py-3.5 bg-[#111111] hover:bg-[#B99A63] text-white text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
                  >
                    {savingCms ? 'Publishing...' : 'Publish All Website Changes'}
                  </button>
                </div>
              </form>
            )}

            {/* =====================================================
                6. PROMOS, REVIEWS & SUBSCRIBERS
            ===================================================== */}
            {tab === 'marketing' && (
              <div className="space-y-8">
                <h1 className="font-display text-2xl font-semibold text-[#111111]">
                  Promos, Client Reviews &amp; Subscribers
                </h1>

                <div className="bg-white p-6 border border-[#E5E5E0] space-y-5">
                  <h2 className="font-display text-base font-semibold">
                    Promotional Offers
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {overview.promoOffers.map((promo) => (
                      <div
                        key={promo.id}
                        className="p-4 border border-[#E5E5E0] flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-mono-tabular font-semibold text-sm">
                            {promo.code} ({promo.discountPercent}% off)
                          </p>
                          <p className="text-xs text-[#858585]">{promo.title}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleTogglePromo(promo.id, !promo.active)
                            }
                            className={`px-3 py-1.5 text-xs font-semibold uppercase ${
                              promo.active
                                ? 'bg-[#111111] text-white'
                                : 'bg-[#F5F5F3] text-[#858585]'
                            }`}
                          >
                            {promo.active ? 'Active' : 'Paused'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePromo(promo.id)}
                            aria-label={`Delete ${promo.code}`}
                            className="p-1.5 text-[#858585] hover:text-rose-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={handleCreatePromo}
                    className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-4 border-t border-[#E5E5E0]"
                  >
                    <input
                      type="text"
                      value={newPromoCode}
                      onChange={(e) => setNewPromoCode(e.target.value)}
                      placeholder="Code (e.g. WINTER20)"
                      required
                      className="px-3 py-2 border border-[#E5E5E0] text-xs"
                    />
                    <input
                      type="text"
                      value={newPromoTitle}
                      onChange={(e) => setNewPromoTitle(e.target.value)}
                      placeholder="Offer description"
                      required
                      className="px-3 py-2 border border-[#E5E5E0] text-xs"
                    />
                    <input
                      type="number"
                      min={1}
                      max={80}
                      value={newPromoDiscount}
                      onChange={(e) =>
                        setNewPromoDiscount(Number(e.target.value))
                      }
                      placeholder="Discount %"
                      className="px-3 py-2 border border-[#E5E5E0] text-xs tabular-nums"
                    />
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={0}
                        value={newPromoMin}
                        onChange={(e) => setNewPromoMin(Number(e.target.value))}
                        placeholder="Min PKR"
                        className="w-24 px-3 py-2 border border-[#E5E5E0] text-xs tabular-nums"
                      />
                      <button
                        type="submit"
                        className="flex-1 px-4 py-2 bg-[#111111] text-white text-xs font-semibold uppercase"
                      >
                        Add Code
                      </button>
                    </div>
                  </form>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white p-6 border border-[#E5E5E0]">
                    <h2 className="font-display text-base font-semibold mb-4">
                      Reviews Moderation ({overview.reviews.length})
                    </h2>
                    <div className="space-y-3 max-h-80 overflow-y-auto">
                      {overview.reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="p-3.5 border border-[#E5E5E0] flex items-start justify-between gap-3 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-[#111111]">
                              {rev.customerName} · {rev.rating}★
                            </p>
                            <p className="text-[11px] text-[#B99A63]">
                              {rev.productName}
                            </p>
                            <p className="text-[#171717]/80 mt-1">{rev.comment}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev.id)}
                            aria-label="Delete review"
                            className="text-[#858585] hover:text-rose-600 shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white p-6 border border-[#E5E5E0]">
                    <h2 className="font-display text-base font-semibold mb-4">
                      Newsletter Subscribers ({overview.subscribers.length})
                    </h2>
                    {overview.subscribers.length === 0 ? (
                      <p className="text-xs text-[#858585]">
                        No newsletter subscribers yet.
                      </p>
                    ) : (
                      <ul className="divide-y divide-[#E5E5E0] text-xs max-h-80 overflow-y-auto">
                        {overview.subscribers.map((s) => (
                          <li
                            key={s.id}
                            className="py-2.5 flex justify-between"
                          >
                            <span>{s.email}</span>
                            <span className="text-[#858585]">
                              {new Date(s.subscribedAt).toLocaleDateString()}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* =====================================================
                7. CUSTOMERS & STUDIO PASSWORD SECURITY
            ===================================================== */}
            {tab === 'customers' && (
              <div className="space-y-8">
                <h1 className="font-display text-2xl font-semibold text-[#111111]">
                  Clients &amp; Studio Security
                </h1>

                <div className="bg-white border border-[#E5E5E0] overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E5E5E0] text-[#858585] uppercase bg-[#F5F5F3]">
                      <tr>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">Phone</th>
                        <th className="py-3 px-4">Orders</th>
                        <th className="py-3 px-4 text-right">Total Spent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E0]">
                      {overview.customers.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-10 text-center text-[#858585]"
                          >
                            No registered customers yet.
                          </td>
                        </tr>
                      ) : (
                        overview.customers.map((c) => (
                          <tr key={c.id}>
                            <td className="py-3.5 px-4 font-semibold">
                              {c.name}
                            </td>
                            <td className="py-3.5 px-4">{c.email}</td>
                            <td className="py-3.5 px-4">{c.phone || '—'}</td>
                            <td className="py-3.5 px-4 tabular-nums">
                              {c.orderCount}
                            </td>
                            <td className="py-3.5 px-4 text-right tabular-nums font-medium">
                              {formatPKR(c.totalSpent)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="bg-white p-6 border border-[#E5E5E0] max-w-lg space-y-4">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-[#B99A63]" />
                    <h2 className="font-display text-base font-semibold">
                      Studio Access Password
                    </h2>
                  </div>

                  {overview.usesEnvPasscode ? (
                    <p className="text-xs text-[#858585] leading-relaxed">
                      Your studio password is currently managed via the server{' '}
                      <span className="font-mono-tabular text-[#111111]">
                        ADMIN_PASSCODE
                      </span>{' '}
                      secret. Update it in AI Studio Settings &rarr; Secrets to change it.
                    </p>
                  ) : (
                    <form onSubmit={handleChangePassword} className="space-y-3">
                      <div>
                        <label className="block text-xs uppercase text-[#858585] mb-1">
                          Current Password
                        </label>
                        <input
                          type="password"
                          required
                          value={currPass}
                          onChange={(e) => setCurrPass(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase text-[#858585] mb-1">
                          New Password (8+ characters)
                        </label>
                        <input
                          type="password"
                          required
                          minLength={8}
                          value={nextPass}
                          onChange={(e) => setNextPass(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase text-[#858585] mb-1">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          required
                          minLength={8}
                          value={confirmNextPass}
                          onChange={(e) => setConfirmNextPass(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={savingPass}
                        className="px-5 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.15em]"
                      >
                        {savingPass ? 'Updating...' : 'Update Studio Password'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </>
        ) : null}
      </main>
    </motion.div>
  );
};
