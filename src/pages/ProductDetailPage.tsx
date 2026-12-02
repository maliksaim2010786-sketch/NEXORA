import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { WordReveal } from '../components/MotionSystem';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';
import { categoryNameToSlug, formatPKR, useStore } from '../context/StoreContext';

export const ProductDetailPage: React.FC = () => {
  const {
    products,
    selectedProductId,
    navigate,
    addToCart,
    wishlist,
    toggleWishlist,
    reviews,
    refreshStorefront,
    customer,
    customerToken,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.id === selectedProductId) || products[0],
    [products, selectedProductId]
  );

  const gallery = useMemo(() => {
    if (!product) return [];
    const imgs = [product.imageUrl, ...(product.gallery || [])];
    return Array.from(new Set(imgs));
  }, [product]);

  const [activeImage, setActiveImage] = useState(gallery[0] || '');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [qty, setQty] = useState(1);
  const mainImageRef = useRef<HTMLDivElement | null>(null);

  const [revName, setRevName] = useState(customer?.name || '');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [revMessage, setRevMessage] = useState('');

  useEffect(() => {
    if (product) {
      setActiveImage(product.imageUrl);
      setSelectedColor(product.colors[0]?.name || '');
      setSelectedSize(product.sizes?.[0] || '');
      setQty(1);
    }
  }, [product]);

  if (!product) {
    return (
      <main className="pt-32 pb-24 text-center">
        <p>Product not found.</p>
      </main>
    );
  }

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const related = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 3);
  const fallbackRelated =
    related.length > 0
      ? related
      : products.filter((p) => p.id !== product.id).slice(0, 3);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevSubmitting(true);
    setRevMessage('');
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(customerToken ? { Authorization: `Bearer ${customerToken}` } : {}),
        },
        body: JSON.stringify({
          productId: product.id,
          customerName: revName,
          rating: revRating,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not post review.');
      await refreshStorefront();
      setRevComment('');
      setRevMessage('Review published.');
    } catch (err) {
      setRevMessage(
        err instanceof Error ? err.message : 'Unable to submit review.'
      );
    } finally {
      setRevSubmitting(false);
    }
  };

  return (
    <main className="bg-white min-h-screen pt-24 pb-24">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="mb-8 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#858585] hover:text-[#111111] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Catalog</span>
        </button>

        {/* Contiguous Purchase Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky Gallery Left */}
          <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-24">
            <div ref={mainImageRef} className="bg-[#F5F5F3] overflow-hidden">
              <ProductVisual
                imageUrl={activeImage || product.imageUrl}
                alt={product.name}
                aspect="4/3"
              />
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {gallery.map((imgUrl) => (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`overflow-hidden border transition-all ${
                      activeImage === imgUrl
                        ? 'border-[#111111]'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <ProductVisual imageUrl={imgUrl} alt={product.name} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Purchase Module Right */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="border-b border-[#E5E5E0] pb-6">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-[#858585]">
                <span className="flex flex-wrap items-center gap-1.5">
                  <span>{product.brand}</span>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('category', {
                        category: product.category,
                        categorySlug: categoryNameToSlug(product.category),
                      })
                    }
                    className="text-[#111111] hover:text-[#B99A63] underline underline-offset-4 transition-colors"
                  >
                    {product.category}
                  </button>
                  {product.subCategory && (
                    <>
                      <span>·</span>
                      <span>{product.subCategory}</span>
                    </>
                  )}
                </span>
                <span className="font-mono-tabular">{product.sku}</span>
              </div>

              <WordReveal
                text={product.name}
                as="h1"
                inView={false}
                className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111]"
              />

              <div className="mt-4 flex items-baseline gap-3 tabular-nums">
                <span className="font-display text-2xl font-semibold text-[#111111]">
                  {formatPKR(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-base text-[#858585] line-through">
                    {formatPKR(product.originalPrice)}
                  </span>
                )}
                {product.discountLabel && (
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B99A63]">
                    {product.discountLabel}
                  </span>
                )}
              </div>

              <p className="mt-2 text-xs text-[#858585] tabular-nums">
                {product.stock > 0
                  ? `${product.stock} units available in studio inventory`
                  : 'Currently out of stock'}
              </p>
            </div>

            <p className="text-sm sm:text-base text-[#171717]/80 leading-relaxed">
              {product.description}
            </p>

            {/* Color Selection */}
            {product.colors.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#858585] mb-2.5">
                  Finish:{' '}
                  <span className="text-[#111111] font-medium">
                    {selectedColor}
                  </span>
                </p>
                <div className="flex items-center gap-3">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      aria-label={`Finish ${c.name}`}
                      className={`w-7 h-7 rounded-full border ${
                        selectedColor === c.name
                          ? 'ring-2 ring-offset-2 ring-[#111111] border-[#111111]'
                          : 'border-black/20'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#858585] mb-2.5">
                  Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`px-4 py-2 text-xs font-medium border transition-colors ${
                        selectedSize === s
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'border-[#E5E5E0] text-[#171717] hover:border-[#111111]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity + Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-[#E5E5E0]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-3.5 hover:bg-[#F5F5F3]"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-5 text-sm font-medium tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(Math.max(1, product.stock), q + 1))
                    }
                    aria-label="Increase quantity"
                    className="p-3.5 hover:bg-[#F5F5F3]"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => {
                    const rect =
                      mainImageRef.current?.getBoundingClientRect() || null;
                    addToCart(product, {
                      quantity: qty,
                      color: selectedColor,
                      size: selectedSize,
                      sourceRect: rect,
                    });
                  }}
                  className="flex-1 py-4 px-6 bg-[#111111] hover:bg-[#B99A63] disabled:bg-[#858585] text-white text-xs font-semibold tracking-[0.2em] uppercase inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    {product.stock > 0 ? 'Add to Bag' : 'Out of Stock'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Save to wishlist"
                  className="p-4 border border-[#E5E5E0] hover:border-[#111111] transition-colors"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      wishlist.includes(product.id)
                        ? 'fill-[#B99A63] text-[#B99A63]'
                        : ''
                    }`}
                  />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => {
                  addToCart(product, {
                    quantity: qty,
                    color: selectedColor,
                    size: selectedSize,
                  });
                  navigate('checkout');
                }}
                className="w-full py-3.5 border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white disabled:opacity-40 text-xs font-semibold uppercase tracking-[0.2em] transition-colors"
              >
                Buy Now
              </button>
            </div>

            {/* Specifications */}
            <div className="pt-6 border-t border-[#E5E5E0]">
              <h2 className="text-xs uppercase tracking-[0.18em] text-[#858585] mb-3">
                Specifications & Craft
              </h2>
              <ul className="space-y-2 text-sm text-[#171717]/85">
                {product.details.map((detail) => (
                  <li key={detail} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#B99A63] shrink-0 mt-0.5" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Product Reviews */}
        <section className="mt-24 pt-16 border-t border-[#E5E5E0]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5">
              <p className="text-xs uppercase tracking-[0.2em] text-[#858585] mb-2">
                Client Feedback
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#111111]">
                Reviews for {product.name}
              </h2>
              <form onSubmit={handleReviewSubmit} className="mt-6 space-y-4">
                <input
                  type="text"
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  required
                  placeholder="Your name"
                  className="w-full px-4 py-3 border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                />
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="w-full px-4 py-3 border border-[#E5E5E0] text-sm bg-white focus:outline-none focus:border-[#111111]"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
                <textarea
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  required
                  placeholder="Write your review..."
                  className="w-full px-4 py-3 border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                />
                <button
                  type="submit"
                  disabled={revSubmitting}
                  className="px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#B99A63] transition-colors"
                >
                  {revSubmitting ? 'Submitting...' : 'Publish Review'}
                </button>
                {revMessage && (
                  <p className="text-xs text-[#171717]">{revMessage}</p>
                )}
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {productReviews.length === 0 ? (
                <div className="p-8 bg-[#F5F5F3] text-sm text-[#858585]">
                  No reviews submitted for this object yet. Share the first
                  impression.
                </div>
              ) : (
                productReviews.map((r) => (
                  <div
                    key={r.id}
                    className="p-6 border border-[#E5E5E0] bg-white space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-[#111111]">
                        {r.customerName}
                      </span>
                      <span className="text-xs text-[#858585]">
                        {r.verifiedPurchase
                          ? 'Verified Order'
                          : r.isSamplePreview
                            ? 'Sample Preview'
                            : 'Customer Review'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[#B99A63]">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-[#B99A63]" />
                      ))}
                    </div>
                    <p className="text-sm text-[#171717]/80">{r.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Related Products */}
        <section className="mt-24 pt-16 border-t border-[#E5E5E0]">
          <h2 className="font-display text-2xl font-semibold text-[#111111] mb-8">
            Complementary Objects
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {fallbackRelated.map((p, idx) => (
              <ProductCard key={p.id} product={p} index={idx} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};
