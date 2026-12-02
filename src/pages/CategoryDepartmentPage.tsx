import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { LineReveal, WordReveal } from '../components/MotionSystem';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';
import { formatPKR, useStore } from '../context/StoreContext';

type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc';

export const CategoryDepartmentPage: React.FC = () => {
  const {
    categories,
    products,
    selectedCategorySlug,
    selectedCategory,
    navigate,
  } = useStore();

  const category = useMemo(() => {
    return (
      categories.find(
        (c) => c.slug === selectedCategorySlug || c.name === selectedCategory
      ) || categories[0]
    );
  }, [categories, selectedCategorySlug, selectedCategory]);

  const [subCategory, setSubCategory] = useState<string>('All');
  const [selectedSize, setSelectedSize] = useState<string>('All');
  const [sort, setSort] = useState<SortOption>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(100000);

  useEffect(() => {
    setSubCategory('All');
    setSelectedSize('All');
    setSort('featured');
    setMaxPrice(100000);
  }, [category?.id]);

  const departmentProducts = useMemo(() => {
    if (!category) return [];
    return products.filter((p) => p.category === category.name);
  }, [products, category]);

  const subCategories = useMemo(() => {
    const set = new Set<string>();
    departmentProducts.forEach((p) => {
      if (p.subCategory) set.add(p.subCategory);
    });
    return ['All', ...Array.from(set)];
  }, [departmentProducts]);

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    departmentProducts.forEach((p) => {
      p.sizes?.forEach((s) => set.add(s));
    });
    return Array.from(set);
  }, [departmentProducts]);

  const filtered = useMemo(() => {
    let list = [...departmentProducts];
    if (subCategory !== 'All') {
      list = list.filter((p) => p.subCategory === subCategory);
    }
    if (selectedSize !== 'All') {
      list = list.filter((p) => p.sizes?.includes(selectedSize));
    }
    list = list.filter((p) => p.price <= maxPrice);

    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'newest') {
      list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return list;
  }, [departmentProducts, subCategory, selectedSize, maxPrice, sort]);

  if (!category) return null;

  return (
    <main className="bg-white min-h-screen pt-20 pb-24">
      {/* Department Editorial Hero Banner */}
      <section className="bg-[#F5F5F3] border-b border-[#E5E5E0]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#858585]"
            >
              <button
                type="button"
                onClick={() => navigate('home')}
                className="hover:text-[#111111] transition-colors"
              >
                Home
              </button>
              <ChevronRight className="w-3.5 h-3.5" />
              <button
                type="button"
                onClick={() => navigate('categories')}
                className="hover:text-[#111111] transition-colors"
              >
                Departments
              </button>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#111111] font-medium">{category.name}</span>
            </nav>

            <WordReveal
              text={category.headline}
              as="h1"
              inView={false}
              className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#111111]"
            />

            <LineReveal
              inView={false}
              delay={0.22}
              className="text-sm sm:text-base text-[#171717]/80 max-w-xl leading-relaxed"
            >
              <p>{category.description}</p>
            </LineReveal>

            <p className="text-xs uppercase tracking-[0.18em] text-[#B99A63] font-semibold tabular-nums pt-1">
              {departmentProducts.length}{' '}
              {departmentProducts.length === 1 ? 'Piece' : 'Pieces'} in{' '}
              {category.name}
            </p>
          </div>

          <div className="lg:col-span-5 overflow-hidden bg-white border border-[#E5E5E0]">
            <ProductVisual
              imageUrl={category.imageUrl}
              alt={category.name}
              aspect="4/3"
            />
          </div>
        </div>
      </section>

      {/* Sub-Category, Size & Sort Controls */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="py-6 border-b border-[#E5E5E0] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Sub-Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {subCategories.map((sub) => {
              const active = subCategory === sub;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSubCategory(sub)}
                  className={`px-4 py-2 text-xs font-medium tracking-[0.08em] transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#111111] text-white'
                      : 'bg-[#F5F5F3] text-[#171717] hover:bg-[#E5E5E0]'
                  }`}
                >
                  {sub === 'All' ? `All ${category.name}` : sub}
                </button>
              );
            })}
          </div>

          {/* Size Filter + Price + Sort */}
          <div className="flex flex-wrap items-center gap-3">
            {availableSizes.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-[#858585] mr-1">Size:</span>
                <button
                  type="button"
                  onClick={() => setSelectedSize('All')}
                  className={`px-2.5 py-1.5 text-xs border transition-colors ${
                    selectedSize === 'All'
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'border-[#E5E5E0] text-[#171717]'
                  }`}
                >
                  All
                </button>
                {availableSizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-2.5 py-1.5 text-xs border transition-colors tabular-nums ${
                      selectedSize === sz
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'border-[#E5E5E0] text-[#171717] hover:border-[#111111]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-[#858585] border border-[#E5E5E0] px-3 py-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#111111]" />
              <span className="whitespace-nowrap tabular-nums">
                Max {formatPKR(maxPrice)}
              </span>
              <input
                type="range"
                min={10000}
                max={100000}
                step={2500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-20 accent-[#111111]"
                aria-label="Maximum price filter"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Sort department products"
              className="px-3 py-2 border border-[#E5E5E0] text-xs bg-white text-[#171717] focus:outline-none focus:border-[#111111]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Filtered Results Summary */}
        <div className="pt-6 flex items-center justify-between text-xs text-[#858585] tabular-nums">
          <span>
            Showing {filtered.length} of {departmentProducts.length} pieces in{' '}
            {category.name}
          </span>
          {(subCategory !== 'All' || selectedSize !== 'All' || maxPrice < 100000) && (
            <button
              type="button"
              onClick={() => {
                setSubCategory('All');
                setSelectedSize('All');
                setMaxPrice(100000);
              }}
              className="text-[#111111] underline underline-offset-4 hover:text-[#B99A63]"
            >
              Reset Department Filters
            </button>
          )}
        </div>

        {/* Products Grid */}
        <div className="py-8">
          {filtered.length === 0 ? (
            <div className="py-20 text-center bg-[#F5F5F3]">
              <p className="font-display text-xl font-medium text-[#111111]">
                No {category.name.toLowerCase()} match these exact filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubCategory('All');
                  setSelectedSize('All');
                  setMaxPrice(100000);
                }}
                className="mt-5 px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.18em]"
              >
                Show All {category.name}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {filtered.map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          )}
        </div>

        {/* Cross-Department Switcher */}
        <div className="mt-10 pt-12 border-t border-[#E5E5E0]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-lg font-semibold text-[#111111]">
              Explore Other Departments
            </h2>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="text-xs font-semibold uppercase tracking-[0.16em] text-[#111111] hover:text-[#B99A63] inline-flex items-center gap-1.5"
            >
              <span>Shop All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories
              .filter((c) => c.id !== category.id)
              .map((other) => (
                <button
                  key={other.id}
                  type="button"
                  onClick={() =>
                    navigate('category', {
                      category: other.name,
                      categorySlug: other.slug,
                    })
                  }
                  className="p-4 bg-[#F5F5F3] hover:bg-[#111111] hover:text-white text-left transition-colors flex items-center justify-between group"
                >
                  <div>
                    <p className="font-display text-sm font-semibold">
                      {other.name}
                    </p>
                    <p className="text-[11px] opacity-65 line-clamp-1">
                      {other.subtitle}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
                </button>
              ))}
          </div>
        </div>
      </section>
    </main>
  );
};
