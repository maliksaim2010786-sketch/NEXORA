import React, { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { CinematicIntro } from './components/MotionSystem';
import { Navbar } from './components/Navbar';
import { QuickViewModal } from './components/QuickViewModal';
import { SearchOverlay } from './components/SearchOverlay';
import { StoreProvider, useStore } from './context/StoreContext';
import { AboutPage } from './pages/AboutPage';
import { AccountPage } from './pages/AccountPage';
import { AdminPage } from './pages/AdminPage';
import { CategoryDepartmentPage } from './pages/CategoryDepartmentPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import {
  CategoriesDirectoryPage,
  CollectionsPage,
  ShopAllPage,
} from './pages/ShopPages';

const AppShell: React.FC = () => {
  const { route, siteSettings } = useStore();
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('nexora_intro_seen') !== 'true';
    } catch {
      return true;
    }
  });

  const introActive = showIntro && siteSettings.introEnabled !== false && route !== 'admin';

  const handleIntroComplete = () => {
    try {
      sessionStorage.setItem('nexora_intro_seen', 'true');
    } catch {
      // ignore
    }
    setShowIntro(false);
  };

  const renderPage = () => {
    switch (route) {
      case 'home':
        return <HomePage introDone={!introActive} />;
      case 'shop':
        return <ShopAllPage mode="shop" />;
      case 'new-arrivals':
        return <ShopAllPage mode="new-arrivals" />;
      case 'best-sellers':
        return <ShopAllPage mode="best-sellers" />;
      case 'categories':
        return <CategoriesDirectoryPage />;
      case 'category':
        return <CategoryDepartmentPage />;
      case 'collections':
        return <CollectionsPage />;
      case 'product':
        return <ProductDetailPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'account':
        return <AccountPage />;
      case 'about':
        return <AboutPage />;
      case 'admin':
        return <AdminPage />;
      default:
        return <HomePage introDone={!introActive} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#171717]">
      <AnimatePresence>
        {introActive && (
          <CinematicIntro
            onComplete={handleIntroComplete}
            brandName={siteSettings.brandName}
            tagline={siteSettings.tagline}
          />
        )}
      </AnimatePresence>

      <Navbar />
      <SearchOverlay />
      <CartDrawer />
      <QuickViewModal />

      <div className="flex-1">{renderPage()}</div>

      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
