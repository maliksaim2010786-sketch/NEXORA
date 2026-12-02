import React, { useMemo, useRef, useState } from 'react';
import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { formatPKR, useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { LUXURY_EASE } from './MotionSystem';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  index = 0,
}) => {
  const {
    navigate,
    addToCart,
    setQuickViewProduct,
    wishlist,
    toggleWishlist,
    reviews,
  } = useStore();

  const imageContainerRef = useRef<HTMLDivElement | null>(null);
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || ''
  );

  const isWishlisted = wishlist.includes(product.id);

  // Only show rating if real (non-sample) reviews or actual reviews exist
  const productReviews = useMemo(
    () => reviews.filter((r) => r.productId === product.id && !r.isSamplePreview),
    [reviews, product.id]
  );

  const avgRating = useMemo(() => {
    if (productReviews.length === 0) return null;
    const sum = productReviews.reduce((s, r) => s + r.rating, 0);
    return (sum / productReviews.length).toFixed(1);
  }, [productReviews]);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    const rect = imageContainerRef.current?.getBoundingClientRect() || null;
    addToCart(product, {
      quantity: 1,
      color: selectedColor,
      sourceRect: rect,
    });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.58,
        delay: Math.min(index * 0.06, 0.36),
        ease: LUXURY_EASE,
      }}
      className="group flex flex-col"
    >
      {/* Visual container */}
      <div
        ref={imageContainerRef}
        onClick={() => navigate('product', { productId: product.id })}
        className="relative cursor-pointer overflow-hidden bg-[#F5F5F3]"
      >
        <ProductVisual
          imageUrl={product.imageUrl}
          alt={product.name}
          imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />

        {/* Maximum 1 subtle editorial marker (never pill cluster) */}
        {(product.discountLabel || product.isNewArrival) && (
          <span className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 bg-white/92 text-[#111111] text-[10px] font-medium tracking-[0.16em] uppercase">
            {product.discountLabel || 'New Season'}
          </span>
        )}

        {/* Top-right Wishlist + Quick View affordances */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label={
              isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'
            }
            className="w-9 h-9 flex items-center justify-center bg-white/92 text-[#111111] hover:bg-[#111111] hover:text-white transition-colors shadow-xs"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isWishlisted ? 'fill-[#B99A63] text-[#B99A63]' : ''
              }`}
            />
          </motion.button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setQuickViewProduct(product);
            }}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 flex items-center justify-center bg-white/92 text-[#111111] hover:bg-[#111111] hover:text-white transition-all opacity-100 lg:opacity-0 lg:group-hover:opacity-100 shadow-xs"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom quick-add bar */}
        <div className="absolute inset-x-3 bottom-3 translate-y-0 lg:translate-y-3 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 transition-all duration-300">
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={handleAddToCart}
            className="w-full py-2.5 px-4 bg-[#111111]/95 hover:bg-[#B99A63] disabled:bg-[#858585] text-white text-[11px] font-medium tracking-[0.18em] uppercase inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>
              {product.stock > 0 ? 'Add to Bag' : 'Out of Stock'}
            </span>
          </button>
        </div>
      </div>

      {/* Product Details — consistent baseline alignment */}
      <div className="pt-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-[#858585]">
            <span className="truncate">
              {product.brand} · {product.category}
            </span>
            {avgRating && (
              <span className="inline-flex items-center gap-1 text-[#171717] shrink-0 tabular-nums">
                <Star className="w-3 h-3 fill-[#B99A63] text-[#B99A63]" />
                {avgRating}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate('product', { productId: product.id })}
            className="mt-1.5 text-left font-display text-base font-semibold text-[#171717] hover:text-[#B99A63] transition-colors line-clamp-1"
          >
            {product.name}
          </button>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5 tabular-nums">
            <span className="text-[15px] font-semibold text-[#111111]">
              {formatPKR(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-[#858585] line-through">
                {formatPKR(product.originalPrice)}
              </span>
            )}
          </div>

          {product.colors.length > 0 && (
            <div className="flex items-center gap-1.5">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  title={c.name}
                  aria-label={`Select color ${c.name}`}
                  onClick={() => setSelectedColor(c.name)}
                  className={`w-3.5 h-3.5 rounded-full border transition-transform ${
                    selectedColor === c.name
                      ? 'border-[#111111] scale-115 ring-1 ring-offset-1 ring-[#111111]'
                      : 'border-black/20'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
};
