import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Heart,
  Menu,
  Search,
  Settings,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore, type PageRoute } from '../context/StoreContext';
import { LUXURY_EASE } from './MotionSystem';
import { ProductVisual } from './ProductVisual';

const NAV_LINKS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'Shop', route: 'shop' },
  { label: 'Categories', route: 'categories' },
  { label: 'New Arrivals', route: 'new-arrivals' },
  { label: 'Collections', route: 'collections' },
  { label: 'About', route: 'about' },
];

export const Navbar: React.FC = () => {
  const {
    route,
    navigate,
    categories,
    cartCount,
    setCartOpen,
    bagIconRef,
    bagBounceKey,
    wishlist,
    wishlistPulseKey,
    setSearchOpen,
    customer,
    siteSettings,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [deptMenuOpen, setDeptMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isTransparentHero =
    route === 'home' && !scrolled && !mobileMenuOpen && !deptMenuOpen;

  if (route === 'admin') {
    return null;
  }

  return (
    <>
      {siteSettings.promoBannerActive &&
        siteSettings.promoBannerText &&
        !bannerDismissed && (
          <div className="relative z-40 bg-[#111111] text-white/90 text-[11px] sm:text-xs tracking-[0.12em] px-10 py-2 text-center">
            <span className="line-clamp-1">{siteSettings.promoBannerText}</span>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss announcement"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/60 hover:text-white transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

      <header
        onMouseLeave={() => setDeptMenuOpen(false)}
        className={`fixed left-0 right-0 z-50 transition-all duration-300 ${
          siteSettings.promoBannerActive && !bannerDismissed && !scrolled
            ? 'top-8'
            : 'top-0'
        } ${
          isTransparentHero
            ? 'bg-gradient-to-b from-black/50 to-transparent text-white border-b border-transparent'
            : 'bg-white/95 backdrop-blur-md text-[#171717] border-b border-[#E5E5E0] shadow-[0_1px_12px_rgba(17,17,17,0.04)]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-6 lg:gap-8">
          {/* Zone 1: Brand Wordmark + mobile toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 hover:opacity-75 transition-opacity"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-display text-lg sm:text-xl font-semibold tracking-[0.22em] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99A63]"
            >
              {siteSettings.brandName || 'NEXORA'}
            </button>
          </div>

          {/* Zone 2: Clean single-line typography navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-7 text-[13px] font-medium tracking-[0.06em]"
          >
            {NAV_LINKS.map((item) => {
              const isCatLink = item.route === 'categories';
              const active =
                route === item.route || (isCatLink && route === 'category');
              return (
                <button
                  key={item.route}
                  type="button"
                  onMouseEnter={() => {
                    if (isCatLink) setDeptMenuOpen(true);
                    else setDeptMenuOpen(false);
                  }}
                  onClick={() => {
                    setDeptMenuOpen(false);
                    navigate(item.route);
                  }}
                  className={`group relative py-1 whitespace-nowrap shrink-0 transition-opacity inline-flex items-center gap-1 ${
                    active ? 'opacity-100' : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  <span>{item.label}</span>
                  {isCatLink && (
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        deptMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] origin-left transition-transform duration-300 ${
                      isTransparentHero ? 'bg-white' : 'bg-[#111111]'
                    } ${
                      active
                        ? 'scale-x-100'
                        : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Right Utility Affordances */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search catalog"
              className="p-2.5 hover:opacity-75 transition-opacity focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99A63]"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => navigate('account')}
              aria-label={customer ? `Account (${customer.name})` : 'Account'}
              className="p-2.5 hover:opacity-75 transition-opacity flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99A63]"
            >
              <User className="w-[18px] h-[18px]" />
              {customer && (
                <span className="hidden xl:inline text-xs font-medium max-w-[80px] truncate">
                  {customer.name.split(' ')[0]}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('account')}
              aria-label={`Wishlist (${wishlist.length} items)`}
              className="relative p-2.5 hover:opacity-75 transition-opacity focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99A63]"
            >
              <motion.span
                key={wishlistPulseKey}
                initial={wishlistPulseKey > 0 ? { scale: 1.3 } : false}
                animate={{ scale: 1 }}
                transition={{ duration: 0.35, ease: LUXURY_EASE }}
                className="inline-flex"
              >
                <Heart
                  className={`w-[18px] h-[18px] ${
                    wishlist.length > 0 ? 'fill-[#B99A63] text-[#B99A63]' : ''
                  }`}
                />
              </motion.span>
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1 text-[10px] font-semibold tabular-nums leading-none">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              ref={bagIconRef}
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Shopping bag (${cartCount} items)`}
              className="relative p-2.5 hover:opacity-75 transition-opacity flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99A63]"
            >
              <motion.span
                key={bagBounceKey}
                initial={bagBounceKey > 0 ? { scale: 1.38, y: -4 } : false}
                animate={{ scale: 1, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 420,
                  damping: 18,
                }}
                className="inline-flex"
              >
                <ShoppingBag className="w-[18px] h-[18px]" />
              </motion.span>
              <motion.span
                key={`count-${cartCount}`}
                initial={cartCount > 0 ? { scale: 1.25 } : false}
                animate={{ scale: 1 }}
                className="text-xs font-semibold tabular-nums min-w-[14px] text-center"
              >
                {cartCount}
              </motion.span>
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              aria-label="Open Admin Studio"
              title="Admin Studio"
              className="hidden sm:inline-flex p-2.5 hover:opacity-75 transition-opacity focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99A63]"
            >
              <Settings className="w-[17px] h-[17px]" />
            </button>
          </div>
        </div>

        {/* Desktop Categories Mega-Dropdown */}
        <AnimatePresence>
          {deptMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: LUXURY_EASE }}
              className="hidden lg:block bg-white text-[#171717] border-t border-[#E5E5E0] shadow-xl"
            >
              <div className="max-w-[1440px] mx-auto px-12 py-8">
                <div className="flex items-center justify-between mb-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#858585]">
                    Shop By Department
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setDeptMenuOpen(false);
                      navigate('categories');
                    }}
                    className="text-xs font-semibold uppercase tracking-[0.16em] text-[#111111] hover:text-[#B99A63] inline-flex items-center gap-1.5"
                  >
                    <span>All Departments</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-3 xl:grid-cols-5 gap-4">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setDeptMenuOpen(false);
                        navigate('category', {
                          category: cat.name,
                          categorySlug: cat.slug,
                        });
                      }}
                      className="group text-left flex items-center gap-3 p-2.5 bg-[#F5F5F3]/70 hover:bg-[#111111] hover:text-white transition-colors"
                    >
                      <div className="w-16 shrink-0 overflow-hidden">
                        <ProductVisual imageUrl={cat.imageUrl} alt={cat.name} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-semibold truncate">
                          {cat.name}
                        </p>
                        <p className="text-[11px] opacity-65 truncate">
                          {cat.subtitle}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Slide-In Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-[90] bg-black/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.38, ease: LUXURY_EASE }}
              className="fixed top-0 left-0 bottom-0 z-[100] w-[82vw] max-w-sm bg-white text-[#171717] flex flex-col justify-between p-7 shadow-2xl overflow-y-auto"
              aria-label="Mobile Menu"
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-[#E5E5E0]">
                  <span className="font-display text-lg font-semibold tracking-[0.22em]">
                    {siteSettings.brandName || 'NEXORA'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="p-2 text-[#171717]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-4">
                  {NAV_LINKS.map((item, idx) => (
                    <motion.button
                      key={item.route}
                      type="button"
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.04 + idx * 0.035,
                        duration: 0.3,
                        ease: LUXURY_EASE,
                      }}
                      onClick={() => {
                        navigate(item.route);
                        setMobileMenuOpen(false);
                      }}
                      className={`text-left font-display text-xl font-medium tracking-tight ${
                        route === item.route
                          ? 'text-[#111111] underline underline-offset-8 decoration-[#B99A63]'
                          : 'text-[#171717]/80 hover:text-[#111111]'
                      }`}
                    >
                      {item.label}
                    </motion.button>
                  ))}
                </nav>

                {/* Mobile Department Shortcuts */}
                <div className="mt-7 pt-5 border-t border-[#E5E5E0]">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#858585] mb-3">
                    Departments
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          navigate('category', {
                            category: cat.name,
                            categorySlug: cat.slug,
                          });
                          setMobileMenuOpen(false);
                        }}
                        className="py-2 px-3 bg-[#F5F5F3] text-left font-medium hover:bg-[#111111] hover:text-white transition-colors"
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-[#E5E5E0] flex flex-col gap-3 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    navigate('best-sellers');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left text-[#858585] hover:text-[#111111]"
                >
                  Best Sellers
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('account');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left text-[#858585] hover:text-[#111111]"
                >
                  Customer Account & Orders
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('admin');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left text-[#858585] hover:text-[#111111]"
                >
                  Admin Studio
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
