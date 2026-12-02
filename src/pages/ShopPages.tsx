import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';
import {
  LineReveal,
  LUXURY_EASE,
  WordReveal,
} from '../components/MotionSystem';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';
import { formatPKR, useStore } from '../context/StoreContext';

type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc';
const PAGE_SIZE = 24;

export const ShopAllPage: React.FC<{
  mode?: 'shop' | 'new-arrivals' | 'best-sellers';
}> = ({ mode = 'shop' }) => {
  const {
    products,
    categories,
    selectedCategory,
    navigate,
    bestSellerIds,
  } = useStore();

  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOption>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(100000);
  const [page, setPage] = useState<number>(1);

  useEffect(() => {
    setPage(1);
  }, [mode, selectedCategory, query, maxPrice, sort]);

  const pageMeta = useMemo(() => {
    if (mode === 'new-arrivals') {
      return {
        kicker: 'Just Arrived',
        heading: 'NEW SEASON. NEW POSSIBILITIES.',
        subtitle:
          'Fresh studio arrivals across tailoring, precision acoustics, and horology.',
      };
    }
    if (mode === 'best-sellers') {
      return {
        kicker: 'Ranked By Client Demand',
        heading: 'MOST COVETED OBJECTS.',
        subtitle:
          bestSellerIds.length > 0
            ? 'Ordered by actual client purchase volume across NEXORA.'
            : 'Featured studio classics — live order volume updates ranking automatically as orders are placed.',
      };
    }
    return {
      kicker: 'Sample Catalog · Complete Department',
      heading: 'CURATED FOR YOUR LIFESTYLE.',
      subtitle:
        'Filter by department, price threshold, and finish across the entire NEXORA archive.',
    };
  }, [mode, bestSellerIds.length]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (mode === 'new-arrivals') {
      list = list.filter((p) => p.isNewArrival);
    }

    if (mode === 'best-sellers' && bestSellerIds.length > 0) {
      const rankMap = new Map(bestSellerIds.map((id, i) => [id, i]));
      list.sort(
        (a, b) => (rankMap.get(a.id) ?? 999) - (rankMap.get(b.id) ?? 999)
      );
    }

    if (selectedCategory !== 'All') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.subCategory || '').toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    list = list.filter((p) => p.price <= maxPrice);

    if (sort === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sort === 'newest') {
      list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return list;
  }, [products, mode, bestSellerIds, selectedCategory, query, maxPrice, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, safePage]);

  const goToPage = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="bg-white min-h-screen pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="border-b border-[#E5E5E0] pb-10">
          <p className="text-xs uppercase tracking-[0.22em] text-[#858585] mb-3">
            {pageMeta.kicker}
          </p>
          <WordReveal
            text={pageMeta.heading}
            as="h1"
            inView={false}
            className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#111111]"
          />
          <LineReveal delay={0.25} inView={false} className="mt-3 text-sm sm:text-base text-[#858585] max-w-2xl">
            <p>{pageMeta.subtitle}</p>
          </LineReveal>
        </div>

        {/* Interactive Filter & Sort Toolbar */}
        <div className="py-6 border-b border-[#E5E5E0] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => navigate(mode, { category: 'All' })}
              className={`px-3.5 py-2 text-xs font-medium tracking-[0.08em] transition-colors whitespace-nowrap ${
                selectedCategory === 'All'
                  ? 'bg-[#111111] text-white'
                  : 'bg-[#F5F5F3] text-[#171717] hover:bg-[#E5E5E0]'
              }`}
            >
              All
            </button>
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
                className="px-3.5 py-2 text-xs font-medium tracking-[0.08em] transition-colors whitespace-nowrap bg-[#F5F5F3] text-[#171717] hover:bg-[#111111] hover:text-white"
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#858585] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by keyword..."
                className="pl-9 pr-3 py-2 border border-[#E5E5E0] text-xs w-48 sm:w-56 focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-[#858585] border border-[#E5E5E0] px-3 py-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#111111]" />
              <span className="whitespace-nowrap tabular-nums">
                Up to {formatPKR(maxPrice)}
              </span>
              <input
                type="range"
                min={10000}
                max={100000}
                step={2500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-24 accent-[#111111]"
                aria-label="Maximum price filter"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Sort products"
              className="px-3 py-2 border border-[#E5E5E0] text-xs bg-white text-[#171717] focus:outline-none focus:border-[#111111]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div className="py-5 flex items-center justify-between text-xs text-[#858585]">
          <span className="tabular-nums">
            {filteredProducts.length === 0
              ? 'Showing 0 pieces'
              : `Showing ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(
                  safePage * PAGE_SIZE,
                  filteredProducts.length
                )} of ${filteredProducts.length} pieces`}
          </span>
          {(selectedCategory !== 'All' || query || maxPrice < 100000) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setMaxPrice(100000);
                navigate(mode, { category: 'All' });
              }}
              className="text-[#111111] underline underline-offset-4 hover:text-[#B99A63]"
            >
              Reset Filters
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-24 text-center bg-[#F5F5F3]">
            <p className="font-display text-xl font-medium text-[#111111]">
              No products match the current filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setMaxPrice(100000);
                navigate(mode, { category: 'All' });
              }}
              className="mt-5 px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.18em]"
            >
              View All Products
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {paginatedProducts.map((p, idx) => (
                <ProductCard key={p.id} product={p} index={idx} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-14 pt-8 border-t border-[#E5E5E0] flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => goToPage(safePage - 1)}
                  className="px-4 py-2.5 border border-[#E5E5E0] text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] hover:border-[#111111] disabled:opacity-35 inline-flex items-center gap-1.5"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <div className="flex flex-wrap items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => goToPage(num)}
                        className={`w-9 h-9 text-xs font-medium tabular-nums transition-colors ${
                          num === safePage
                            ? 'bg-[#111111] text-white'
                            : 'bg-[#F5F5F3] text-[#171717] hover:bg-[#E5E5E0]'
                        }`}
                      >
                        {num}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => goToPage(safePage + 1)}
                  className="px-4 py-2.5 border border-[#E5E5E0] text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] hover:border-[#111111] disabled:opacity-35 inline-flex items-center gap-1.5"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
};

export const CategoriesDirectoryPage: React.FC = () => {
  const { categories, products, navigate } = useStore();

  return (
    <main className="bg-white min-h-screen pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="border-b border-[#E5E5E0] pb-10 mb-12">
          <p className="text-xs uppercase tracking-[0.22em] text-[#858585] mb-3">
            Departments
          </p>
          <WordReveal
            text="CURATED FOR YOUR LIFESTYLE."
            as="h1"
            inView={false}
            className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#111111]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categories.map((cat, idx) => {
            const count = products.filter((p) => p.category === cat.name).length;
            return (
              <motion.button
                key={cat.id}
                type="button"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: idx * 0.05,
                  duration: 0.5,
                  ease: LUXURY_EASE,
                }}
                onClick={() =>
                  navigate('category', {
                    category: cat.name,
                    categorySlug: cat.slug,
                  })
                }
                className="group text-left bg-[#F5F5F3] overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch hover:shadow-lg transition-shadow"
              >
                <div className="sm:col-span-6 overflow-hidden">
                  <ProductVisual
                    imageUrl={cat.imageUrl}
                    alt={cat.name}
                    aspect="4/3"
                    imgClassName="group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="sm:col-span-6 p-7 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#858585] tabular-nums">
                      {count} {count === 1 ? 'Piece' : 'Pieces'}
                    </span>
                    <h2 className="mt-2 font-display text-2xl font-semibold text-[#111111]">
                      {cat.name}
                    </h2>
                    <p className="mt-2 text-sm text-[#858585]">
                      {cat.subtitle}
                    </p>
                  </div>
                  <div className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#111111] group-hover:text-[#B99A63]">
                    <span>Explore Department</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </main>
  );
};

export const CollectionsPage: React.FC = () => {
  const { collections, products, selectedCollectionId, navigate } = useStore();
  const [page, setPage] = useState(1);

  const activeCollection =
    collections.find((c) => c.id === selectedCollectionId) || collections[0];

  useEffect(() => {
    setPage(1);
  }, [activeCollection?.id]);

  const collectionProducts = useMemo(() => {
    if (!activeCollection) return products;
    const matched = products.filter(
      (p) => p.collectionId === activeCollection.id
    );
    return matched.length > 0 ? matched : products.slice(0, 6);
  }, [activeCollection, products]);

  const totalPages = Math.max(1, Math.ceil(collectionProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedCollectionProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return collectionProducts.slice(start, start + PAGE_SIZE);
  }, [collectionProducts, safePage]);

  return (
    <main className="bg-white min-h-screen pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="border-b border-[#E5E5E0] pb-10 mb-10">
          <p className="text-xs uppercase tracking-[0.22em] text-[#858585] mb-3">
            Curated Capsule Edits
          </p>
          <WordReveal
            text="NEW SEASON. NEW POSSIBILITIES."
            as="h1"
            inView={false}
            className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#111111]"
          />
          <div className="mt-8 flex flex-wrap gap-2">
            {collections.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() =>
                  navigate('collections', { collectionId: col.id })
                }
                className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                  activeCollection?.id === col.id
                    ? 'bg-[#111111] text-white'
                    : 'bg-[#F5F5F3] text-[#171717] hover:bg-[#E5E5E0]'
                }`}
              >
                {col.title}
              </button>
            ))}
          </div>
        </div>

        {activeCollection && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#F5F5F3] mb-12">
              <div className="lg:col-span-7 overflow-hidden">
                <ProductVisual
                  imageUrl={activeCollection.imageUrl}
                  alt={activeCollection.title}
                  aspect="16/9"
                  className="h-full"
                />
              </div>
              <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-center">
                <span className="text-xs uppercase tracking-[0.2em] text-[#B99A63]">
                  {activeCollection.accentNote}
                </span>
                <h2 className="mt-3 font-display text-3xl font-semibold text-[#111111]">
                  {activeCollection.title}
                </h2>
                <p className="mt-2 text-sm uppercase tracking-[0.12em] text-[#858585]">
                  {activeCollection.subtitle}
                </p>
                <p className="mt-5 text-sm sm:text-base text-[#171717]/80 leading-relaxed">
                  {activeCollection.description}
                </p>
                <p className="mt-5 text-xs uppercase tracking-[0.18em] text-[#858585] tabular-nums">
                  {collectionProducts.length} Curated Pieces
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {paginatedCollectionProducts.map((p, idx) => (
                <ProductCard key={p.id} product={p} index={idx} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-14 pt-8 border-t border-[#E5E5E0] flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => {
                    setPage(safePage - 1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-4 py-2.5 border border-[#E5E5E0] text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] hover:border-[#111111] disabled:opacity-35 inline-flex items-center gap-1.5"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <div className="flex flex-wrap items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => {
                          setPage(num);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`w-9 h-9 text-xs font-medium tabular-nums transition-colors ${
                          num === safePage
                            ? 'bg-[#111111] text-white'
                            : 'bg-[#F5F5F3] text-[#171717] hover:bg-[#E5E5E0]'
                        }`}
                      >
                        {num}
                      </button>
                    )
                  )}
                </div>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => {
                    setPage(safePage + 1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-4 py-2.5 border border-[#E5E5E0] text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] hover:border-[#111111] disabled:opacity-35 inline-flex items-center gap-1.5"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
};
