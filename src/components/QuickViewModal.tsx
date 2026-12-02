import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Heart, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { formatPKR, useStore } from '../context/StoreContext';
import { LUXURY_EASE } from './MotionSystem';
import { ProductVisual } from './ProductVisual';

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    wishlist,
    toggleWishlist,
    navigate,
  } = useStore();

  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const imageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (quickViewProduct) {
      setColor(quickViewProduct.colors[0]?.name || '');
      setSize(quickViewProduct.sizes?.[0] || '');
      setQty(1);
    }
  }, [quickViewProduct]);

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <div className="fixed inset-0 z-[115] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickViewProduct(null)}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.32, ease: LUXURY_EASE }}
            className="relative z-10 w-full max-w-4xl bg-white text-[#171717] grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-2xl"
            role="dialog"
            aria-label={`Quick view ${quickViewProduct.name}`}
          >
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close quick view"
              className="absolute top-4 right-4 z-20 p-2 bg-white/90 text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div ref={imageRef} className="bg-[#F5F5F3] h-full min-h-[300px]">
              <ProductVisual
                imageUrl={quickViewProduct.imageUrl}
                alt={quickViewProduct.name}
                aspect="auto"
                className="h-full"
              />
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#858585]">
                  {quickViewProduct.brand} · {quickViewProduct.category}
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-[#111111]">
                  {quickViewProduct.name}
                </h2>
                <div className="mt-3 flex items-baseline gap-3 tabular-nums">
                  <span className="text-xl font-semibold text-[#111111]">
                    {formatPKR(quickViewProduct.price)}
                  </span>
                  {quickViewProduct.originalPrice && (
                    <span className="text-sm text-[#858585] line-through">
                      {formatPKR(quickViewProduct.originalPrice)}
                    </span>
                  )}
                </div>

                <p className="mt-4 text-sm text-[#171717]/80 leading-relaxed">
                  {quickViewProduct.description}
                </p>

                {quickViewProduct.colors.length > 0 && (
                  <div className="mt-5">
                    <span className="text-xs uppercase tracking-[0.14em] text-[#858585]">
                      Finish: <strong className="text-[#171717]">{color}</strong>
                    </span>
                    <div className="mt-2 flex items-center gap-2.5">
                      {quickViewProduct.colors.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setColor(c.name)}
                          className={`w-6 h-6 rounded-full border ${
                            color === c.name
                              ? 'ring-2 ring-offset-2 ring-[#111111] border-[#111111]'
                              : 'border-black/20'
                          }`}
                          style={{ backgroundColor: c.hex }}
                          aria-label={c.name}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {quickViewProduct.sizes && quickViewProduct.sizes.length > 0 && (
                  <div className="mt-5">
                    <span className="text-xs uppercase tracking-[0.14em] text-[#858585]">
                      Size
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {quickViewProduct.sizes.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSize(s)}
                          className={`px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                            size === s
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
              </div>

              <div className="mt-8 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center border border-[#E5E5E0]">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="p-3 hover:bg-[#F5F5F3]"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-4 text-sm font-medium tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQty((q) => Math.min(quickViewProduct.stock, q + 1))
                      }
                      className="p-3 hover:bg-[#F5F5F3]"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={quickViewProduct.stock <= 0}
                    onClick={() => {
                      const rect =
                        imageRef.current?.getBoundingClientRect() || null;
                      addToCart(quickViewProduct, {
                        quantity: qty,
                        color,
                        size,
                        sourceRect: rect,
                      });
                      setQuickViewProduct(null);
                    }}
                    className="flex-1 py-3.5 px-5 bg-[#111111] hover:bg-[#B99A63] disabled:bg-[#858585] text-white text-xs font-semibold tracking-[0.18em] uppercase inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {quickViewProduct.stock > 0
                        ? 'Add to Bag'
                        : 'Out of Stock'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(quickViewProduct.id)}
                    aria-label="Toggle wishlist"
                    className="p-3.5 border border-[#E5E5E0] hover:border-[#111111] transition-colors"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        wishlist.includes(quickViewProduct.id)
                          ? 'fill-[#B99A63] text-[#B99A63]'
                          : ''
                      }`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate('product', { productId: quickViewProduct.id })
                  }
                  className="w-full py-2.5 text-xs uppercase tracking-[0.16em] text-[#858585] hover:text-[#111111] inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>View Full Specifications</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
