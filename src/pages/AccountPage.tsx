import React, { useState } from 'react';
import {
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  User,
} from 'lucide-react';
import { WordReveal } from '../components/MotionSystem';
import { ProductVisual } from '../components/ProductVisual';
import { formatPKR, useStore } from '../context/StoreContext';
import type { Order } from '../types';

export const AccountPage: React.FC = () => {
  const {
    customer,
    customerToken,
    customerOrders,
    loginCustomer,
    registerCustomer,
    logoutCustomer,
    refreshCustomerProfile,
    products,
    wishlist,
    toggleWishlist,
    addToCart,
    navigate,
  } = useStore();

  const [authTab, setAuthTab] = useState<'login' | 'register' | 'forgot'>(
    'login'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authMsg, setAuthMsg] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [accountTab, setAccountTab] = useState<
    'profile' | 'orders' | 'wishlist' | 'addresses' | 'track'
  >('orders');

  // Profile edit
  const [editName, setEditName] = useState(customer?.name || '');
  const [editPhone, setEditPhone] = useState(customer?.phone || '');
  const [profileMsg, setProfileMsg] = useState('');

  // Address form
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('Lahore');
  const [addrPostal, setAddrPostal] = useState('');
  const [addrPhone, setAddrPhone] = useState(customer?.phone || '');

  // Order tracking
  const [trackNumber, setTrackNumber] = useState('');
  const [trackEmail, setTrackEmail] = useState(customer?.email || '');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [trackError, setTrackError] = useState('');

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthMsg('');
    setAuthBusy(true);
    try {
      if (authTab === 'login') {
        await loginCustomer(email, password);
      } else if (authTab === 'register') {
        await registerCustomer({ name, email, phone, password });
      } else {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Request failed.');
        setAuthMsg(data.message);
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Authentication failed.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerToken) return;
    setProfileMsg('');
    const res = await fetch('/api/account/profile', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({ name: editName, phone: editPhone }),
    });
    if (res.ok) {
      await refreshCustomerProfile();
      setProfileMsg('Profile updated.');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerToken) return;
    const res = await fetch('/api/account/addresses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({
        label: addrLabel,
        fullName: customer?.name,
        phone: addrPhone || customer?.phone,
        addressLine: addrLine,
        city: addrCity,
        postalCode: addrPostal,
      }),
    });
    if (res.ok) {
      setAddrLine('');
      setAddrPostal('');
      await refreshCustomerProfile();
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!customerToken) return;
    const res = await fetch(`/api/account/addresses/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    if (res.ok) await refreshCustomerProfile();
  };

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError('');
    setTrackedOrder(null);
    const res = await fetch(
      `/api/orders/track/${encodeURIComponent(trackNumber.trim())}?email=${encodeURIComponent(trackEmail.trim())}`
    );
    const data = await res.json();
    if (!res.ok) {
      setTrackError(data.error || 'Order not found.');
      return;
    }
    setTrackedOrder(data.order);
  };

  return (
    <main className="bg-white min-h-screen pt-28 pb-24">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="border-b border-[#E5E5E0] pb-8 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#858585] mb-2">
              Client Portal
            </p>
            <WordReveal
              text={customer ? `WELCOME, ${customer.name.toUpperCase()}.` : 'YOUR NEXORA ACCOUNT.'}
              as="h1"
              inView={false}
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111]"
            />
          </div>

          {customer && (
            <button
              type="button"
              onClick={logoutCustomer}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#E5E5E0] text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] hover:bg-[#111111] hover:text-white transition-colors self-start"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>

        {!customer ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Auth Card */}
            <div className="lg:col-span-6 border border-[#E5E5E0] p-7 sm:p-10">
              <div className="flex gap-5 border-b border-[#E5E5E0] pb-4 mb-6 text-xs font-semibold uppercase tracking-[0.16em]">
                {(
                  [
                    ['login', 'Sign In'],
                    ['register', 'Create Account'],
                    ['forgot', 'Forgot Password'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setAuthTab(key);
                      setAuthError('');
                      setAuthMsg('');
                    }}
                    className={`pb-2 border-b-2 transition-colors ${
                      authTab === key
                        ? 'border-[#111111] text-[#111111]'
                        : 'border-transparent text-[#858585] hover:text-[#111111]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authTab === 'register' && (
                  <>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full px-4 py-3 border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+92 300 0000000"
                        className="w-full px-4 py-3 border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                  />
                </div>

                {authTab !== 'forgot' && (
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      className="w-full px-4 py-3 border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                    />
                  </div>
                )}

                {authError && (
                  <p className="text-xs text-rose-600">{authError}</p>
                )}
                {authMsg && <p className="text-xs text-[#111111]">{authMsg}</p>}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-3.5 bg-[#111111] hover:bg-[#B99A63] text-white text-xs font-semibold uppercase tracking-[0.2em] transition-colors"
                >
                  {authBusy
                    ? 'Processing...'
                    : authTab === 'login'
                      ? 'Sign In'
                      : authTab === 'register'
                        ? 'Register Account'
                        : 'Request Recovery'}
                </button>
              </form>
            </div>

            {/* Guest Order Tracking & Wishlist */}
            <div className="lg:col-span-6 space-y-8">
              <div className="bg-[#F5F5F3] p-7 sm:p-10 border border-[#E5E5E0]">
                <h2 className="font-display text-lg font-semibold text-[#111111] mb-2">
                  Track an Order
                </h2>
                <p className="text-xs text-[#858585] mb-5">
                  Enter your NEXORA order number and email to inspect live
                  fulfillment status.
                </p>
                <form onSubmit={handleTrackOrder} className="space-y-3">
                  <input
                    type="text"
                    value={trackNumber}
                    onChange={(e) => setTrackNumber(e.target.value)}
                    placeholder="Order Number (e.g. NX-1041)"
                    required
                    className="w-full px-4 py-3 bg-white border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                  />
                  <input
                    type="email"
                    value={trackEmail}
                    onChange={(e) => setTrackEmail(e.target.value)}
                    placeholder="Email used at checkout"
                    required
                    className="w-full px-4 py-3 bg-white border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.18em] inline-flex items-center gap-2"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Locate Order</span>
                  </button>
                </form>

                {trackError && (
                  <p className="mt-3 text-xs text-rose-600">{trackError}</p>
                )}

                {trackedOrder && (
                  <div className="mt-5 p-5 bg-white border border-[#E5E5E0] space-y-2 text-sm">
                    <div className="flex justify-between font-semibold">
                      <span className="font-mono-tabular">
                        {trackedOrder.orderNumber}
                      </span>
                      <span className="text-[#B99A63]">{trackedOrder.status}</span>
                    </div>
                    <p className="text-xs text-[#858585]">
                      {trackedOrder.shippingAddress.city}, Pakistan ·{' '}
                      {formatPKR(trackedOrder.total)}
                    </p>
                  </div>
                )}
              </div>

              {/* Guest Wishlist Preview */}
              <div className="border border-[#E5E5E0] p-7">
                <h2 className="font-display text-lg font-semibold text-[#111111] mb-4">
                  Saved Wishlist ({wishlistedProducts.length})
                </h2>
                {wishlistedProducts.length === 0 ? (
                  <p className="text-sm text-[#858585]">
                    Tap the heart icon on any piece to save it here.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {wishlistedProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 border-b border-[#E5E5E0] pb-3 last:border-0"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-16 shrink-0">
                            <ProductVisual imageUrl={p.imageUrl} alt={p.name} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">
                              {p.name}
                            </p>
                            <p className="text-xs text-[#858585] tabular-nums">
                              {formatPKR(p.price)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => addToCart(p, { quantity: 1 })}
                          className="px-3.5 py-2 bg-[#111111] text-white text-[11px] uppercase tracking-[0.14em] shrink-0"
                        >
                          Add to Bag
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Account Sidebar Tabs */}
            <aside className="lg:col-span-3 space-y-1.5">
              {(
                [
                  ['orders', 'My Orders', Package],
                  ['wishlist', `Wishlist (${wishlistedProducts.length})`, Heart],
                  ['addresses', 'Saved Addresses', MapPin],
                  ['profile', 'My Profile', User],
                  ['track', 'Order Tracking', Search],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setAccountTab(key)}
                  className={`w-full px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-[0.14em] flex items-center gap-3 transition-colors ${
                    accountTab === key
                      ? 'bg-[#111111] text-white'
                      : 'bg-[#F5F5F3] text-[#171717] hover:bg-[#E5E5E0]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </aside>

            {/* Account Content */}
            <div className="lg:col-span-9">
              {accountTab === 'orders' && (
                <div className="space-y-4">
                  <h2 className="font-display text-xl font-semibold text-[#111111]">
                    Order History
                  </h2>
                  {customerOrders.length === 0 ? (
                    <div className="p-10 bg-[#F5F5F3] text-center">
                      <p className="text-sm text-[#858585]">
                        You have not placed any orders yet.
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate('shop')}
                        className="mt-4 px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.18em]"
                      >
                        Browse Catalog
                      </button>
                    </div>
                  ) : (
                    customerOrders.map((order) => (
                      <div
                        key={order.id}
                        className="border border-[#E5E5E0] p-6 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E0] pb-3">
                          <div>
                            <span className="font-mono-tabular font-semibold text-sm">
                              {order.orderNumber}
                            </span>
                            <span className="ml-3 text-xs text-[#858585]">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-xs">
                            <span className="font-semibold uppercase tracking-[0.12em] text-[#B99A63]">
                              {order.status}
                            </span>
                            <span className="font-semibold tabular-nums">
                              {formatPKR(order.total)}
                            </span>
                          </div>
                        </div>
                        <div className="space-y-2 text-sm">
                          {order.items.map((item) => (
                            <div
                              key={`${item.productId}-${item.color}`}
                              className="flex justify-between text-[#171717]/80"
                            >
                              <span>
                                {item.name} × {item.quantity}
                              </span>
                              <span className="tabular-nums">
                                {formatPKR(item.price * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {accountTab === 'wishlist' && (
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#111111] mb-6">
                    Saved Wishlist
                  </h2>
                  {wishlistedProducts.length === 0 ? (
                    <p className="p-8 bg-[#F5F5F3] text-sm text-[#858585]">
                      Your wishlist is empty.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {wishlistedProducts.map((p) => (
                        <div
                          key={p.id}
                          className="border border-[#E5E5E0] p-4 flex flex-col justify-between"
                        >
                          <div>
                            <ProductVisual imageUrl={p.imageUrl} alt={p.name} />
                            <h3 className="mt-3 font-display text-base font-semibold">
                              {p.name}
                            </h3>
                            <p className="text-sm tabular-nums text-[#858585]">
                              {formatPKR(p.price)}
                            </p>
                          </div>
                          <div className="mt-4 flex gap-2">
                            <button
                              type="button"
                              onClick={() => addToCart(p, { quantity: 1 })}
                              className="flex-1 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1.5"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Move to Bag</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(p.id)}
                              aria-label="Remove from wishlist"
                              className="p-2.5 border border-[#E5E5E0] text-[#858585] hover:text-[#111111]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {accountTab === 'addresses' && (
                <div className="space-y-8">
                  <h2 className="font-display text-xl font-semibold text-[#111111]">
                    Saved Shipping Addresses
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {customer.addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="p-5 border border-[#E5E5E0] flex justify-between items-start"
                      >
                        <div className="text-sm space-y-1">
                          <p className="font-semibold text-[#111111]">
                            {addr.label}
                          </p>
                          <p className="text-[#171717]/80">{addr.addressLine}</p>
                          <p className="text-xs text-[#858585]">
                            {addr.city} · {addr.postalCode}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr.id)}
                          aria-label="Delete address"
                          className="p-1.5 text-[#858585] hover:text-[#111111]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={handleAddAddress}
                    className="p-6 bg-[#F5F5F3] border border-[#E5E5E0] grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    <h3 className="sm:col-span-2 font-display text-base font-semibold">
                      Add New Address
                    </h3>
                    <input
                      type="text"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      placeholder="Label (Home / Studio)"
                      required
                      className="px-3.5 py-2.5 bg-white border border-[#E5E5E0] text-sm"
                    />
                    <input
                      type="tel"
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      placeholder="Phone"
                      required
                      className="px-3.5 py-2.5 bg-white border border-[#E5E5E0] text-sm"
                    />
                    <input
                      type="text"
                      value={addrLine}
                      onChange={(e) => setAddrLine(e.target.value)}
                      placeholder="Street Address"
                      required
                      className="sm:col-span-2 px-3.5 py-2.5 bg-white border border-[#E5E5E0] text-sm"
                    />
                    <input
                      type="text"
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      placeholder="City"
                      required
                      className="px-3.5 py-2.5 bg-white border border-[#E5E5E0] text-sm"
                    />
                    <input
                      type="text"
                      value={addrPostal}
                      onChange={(e) => setAddrPostal(e.target.value)}
                      placeholder="Postal Code"
                      required
                      className="px-3.5 py-2.5 bg-white border border-[#E5E5E0] text-sm"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-2 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Save Address</span>
                    </button>
                  </form>
                </div>
              )}

              {accountTab === 'profile' && (
                <form
                  onSubmit={handleSaveProfile}
                  className="max-w-lg border border-[#E5E5E0] p-7 space-y-4"
                >
                  <h2 className="font-display text-xl font-semibold text-[#111111]">
                    My Profile
                  </h2>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                      Email
                    </label>
                    <input
                      type="email"
                      value={customer.email}
                      disabled
                      className="w-full px-4 py-3 bg-[#F5F5F3] border border-[#E5E5E0] text-sm text-[#858585]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      required
                      className="w-full px-4 py-3 border border-[#E5E5E0] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full px-4 py-3 border border-[#E5E5E0] text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.18em]"
                  >
                    Update Profile
                  </button>
                  {profileMsg && (
                    <p className="text-xs text-[#B99A63]">{profileMsg}</p>
                  )}
                </form>
              )}

              {accountTab === 'track' && (
                <div className="max-w-lg border border-[#E5E5E0] p-7 space-y-4">
                  <h2 className="font-display text-xl font-semibold text-[#111111]">
                    Order Tracking
                  </h2>
                  <form onSubmit={handleTrackOrder} className="space-y-3">
                    <input
                      type="text"
                      value={trackNumber}
                      onChange={(e) => setTrackNumber(e.target.value)}
                      placeholder="Order Number (e.g. NX-1041)"
                      required
                      className="w-full px-4 py-3 border border-[#E5E5E0] text-sm"
                    />
                    <input
                      type="email"
                      value={trackEmail}
                      onChange={(e) => setTrackEmail(e.target.value)}
                      placeholder="Order Email"
                      required
                      className="w-full px-4 py-3 border border-[#E5E5E0] text-sm"
                    />
                    <button
                      type="submit"
                      className="px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.18em]"
                    >
                      Track Order
                    </button>
                  </form>
                  {trackError && (
                    <p className="text-xs text-rose-600">{trackError}</p>
                  )}
                  {trackedOrder && (
                    <div className="p-5 bg-[#F5F5F3] border border-[#E5E5E0] space-y-2 text-sm">
                      <div className="flex justify-between font-semibold">
                        <span className="font-mono-tabular">
                          {trackedOrder.orderNumber}
                        </span>
                        <span className="text-[#B99A63]">
                          {trackedOrder.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#858585]">
                        {trackedOrder.shippingAddress.addressLine},{' '}
                        {trackedOrder.shippingAddress.city}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
