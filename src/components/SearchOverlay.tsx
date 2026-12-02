import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { formatPKR, useStore } from '../context/StoreContext';
import { LUXURY_EASE } from './MotionSystem';
import { ProductVisual } from './ProductVisual';

export const SearchOverlay: React.FC = () => {
  const {
    searchOpen,
    setSearchOpen,
    products,
    categories,
    recentSearches,
    addRecentSearch,
    navigate,
  } = useStore();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (searchOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(t);
    }
  }, [searchOpen]);

  const trimmed = query.trim().toLowerCase();

  const suggestions = useMemo(() => {
    if (!trimmed) return [];
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(trimmed) ||
        p.brand.toLowerCase().includes(trimmed) ||
        p.category.toLowerCase().includes(trimmed) ||
        (p.subCategory || '').toLowerCase().includes(trimmed) ||
        p.description.toLowerCase().includes(trimmed)
    );
  }, [products, trimmed]);

  const handleSelectProduct = (productId: string) => {
    if (query.trim()) addRecentSearch(query.trim());
    navigate('product', { productId });
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 z-[95] bg-black/45 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, y: -28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            className="fixed top-0 left-0 right-0 z-[105] bg-white border-b border-[#E5E5E0] shadow-2xl"
            role="dialog"
            aria-label="Search NEXORA Catalog"
          >
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-6 sm:py-8">
              <div className="flex items-center gap-4 border-b border-[#111111]/20 pb-4">
                <Search className="w-5 h-5 text-[#858585] shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setSearchOpen(false);
                    if (e.key === 'Enter' && query.trim()) {
                      addRecentSearch(query.trim());
                    }
                  }}
                  placeholder="Search products, brands, or categories..."
                  className="w-full text-base sm:text-xl font-display text-[#171717] placeholder:text-[#858585]/70 bg-transparent focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="text-xs uppercase tracking-[0.15em] text-[#858585] hover:text-[#111111] whitespace-nowrap"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-2 text-[#171717] hover:opacity-70"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Empty state: Recent searches & curated shortcuts */}
              {!trimmed && (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-[#858585] mb-3">
                      Recent Searches
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {recentSearches.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setQuery(item)}
                          className="px-3.5 py-2 text-xs font-medium bg-[#F5F5F3] hover:bg-[#111111] hover:text-white transition-colors"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-[#858585] mb-3">
                      Explore Departments
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-2.5 text-sm">
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() =>
                            navigate('category', {
                              category: cat.name,
                              categorySlug: cat.slug,
                            })
                          }
                          className="text-[#171717] hover:text-[#B99A63] transition-colors inline-flex items-center gap-1"
                        >
                          <span>{cat.name}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Search results */}
              {trimmed && suggestions.length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-[#858585]">
                      {suggestions.length}{' '}
                      {suggestions.length === 1 ? 'Result' : 'Results'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        addRecentSearch(query.trim());
                        navigate('shop');
                      }}
                      className="text-xs uppercase tracking-[0.16em] text-[#111111] hover:text-[#B99A63] inline-flex items-center gap-1.5"
                    >
                      <span>Browse All</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-h-[55vh] overflow-y-auto pr-1">
                    {suggestions.slice(0, 8).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectProduct(p.id)}
                        className="group text-left flex flex-col bg-white hover:bg-[#F5F5F3]/60 transition-colors p-2"
                      >
                        <ProductVisual
                          imageUrl={p.imageUrl}
                          alt={p.name}
                          className="w-full"
                          imgClassName="group-hover:scale-105 transition-transform duration-500"
                        />
                        <span className="mt-3 text-[11px] uppercase tracking-[0.14em] text-[#858585]">
                          {p.brand} · {p.category}
                        </span>
                        <span className="mt-1 text-sm font-semibold text-[#171717] line-clamp-1">
                          {p.name}
                        </span>
                        <span className="mt-1 text-sm tabular-nums text-[#171717]">
                          {formatPKR(p.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* No-results state */}
              {trimmed && suggestions.length === 0 && (
                <div className="mt-8 py-8 text-center border-t border-[#E5E5E0]">
                  <p className="font-display text-lg font-medium text-[#171717]">
                    No matching objects found for &ldquo;{query}&rdquo;
                  </p>
                  <p className="mt-1 text-sm text-[#858585]">
                    Try searching by department such as Clothing, Jackets, Shoes, Watches, or Home &amp; Living.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
