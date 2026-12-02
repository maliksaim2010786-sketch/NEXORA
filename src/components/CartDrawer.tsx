import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { formatPKR, useStore } from '../context/StoreContext';
import { LUXURY_EASE } from './MotionSystem';
import { ProductVisual } from './ProductVisual';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    navigate,
  } = useStore();

  const freeShippingThreshold = 25000;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: LUXURY_EASE }}
            className="fixed top-0 right-0 bottom-0 z-[110] w-full max-w-md bg-white text-[#171717] flex flex-col shadow-2xl"
            aria-label="Shopping Bag"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#E5E5E0] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 text-[#111111]" />
                <h2 className="font-display text-sm font-semibold tracking-[0.18em] uppercase">
                  Your Bag ({cart.reduce((s, i) => s + i.quantity, 0)})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="p-2 text-[#858585] hover:text-[#111111] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Complimentary delivery progress */}
            {cart.length > 0 && (
              <div className="px-6 py-3 bg-[#F5F5F3] border-b border-[#E5E5E0]">
                <p className="text-xs text-[#171717]">
                  {remainingForFreeShipping === 0
                    ? 'Complimentary standard shipping across Pakistan unlocked.'
                    : `Add ${formatPKR(remainingForFreeShipping)} more for complimentary standard shipping.`}
                </p>
                <div className="mt-2 h-1 bg-[#E5E5E0] overflow-hidden">
                  <div
                    className="h-full bg-[#B99A63] transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (cartSubtotal / freeShippingThreshold) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-[#E5E5E0]">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <ShoppingBag className="w-10 h-10 text-[#858585]/50 mb-4" />
                  <p className="font-display text-lg font-medium text-[#171717]">
                    Your bag is currently empty.
                  </p>
                  <p className="mt-2 text-sm text-[#858585] max-w-xs">
                    Explore our seasonal collections and architectural essentials.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate('shop');
                    }}
                    className="mt-6 px-6 py-3 bg-[#111111] text-white text-xs font-medium tracking-[0.18em] uppercase hover:bg-[#B99A63] transition-colors"
                  >
                    Explore Shop
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.key} className="py-5 flex gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setCartOpen(false);
                        navigate('product', { productId: item.product.id });
                      }}
                      className="w-24 shrink-0 overflow-hidden bg-[#F5F5F3]"
                    >
                      <ProductVisual
                        imageUrl={item.product.imageUrl}
                        alt={item.product.name}
                      />
                    </button>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#171717] leading-snug line-clamp-1">
                            {item.product.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            aria-label={`Remove ${item.product.name}`}
                            className="p-1 text-[#858585] hover:text-[#111111] transition-colors shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="mt-0.5 text-xs text-[#858585]">
                          {[item.color, item.size].filter(Boolean).join(' · ') ||
                            item.product.brand}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#E5E5E0]">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, -1)}
                            aria-label="Decrease quantity"
                            className="p-2 text-[#171717] hover:bg-[#F5F5F3] transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-3 text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, 1)}
                            aria-label="Increase quantity"
                            className="p-2 text-[#171717] hover:bg-[#F5F5F3] transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold tabular-nums text-[#171717]">
                          {formatPKR(item.product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="px-6 py-6 border-t border-[#E5E5E0] bg-white">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#858585]">Subtotal</span>
                  <span className="font-display text-lg font-semibold tabular-nums text-[#111111]">
                    {formatPKR(cartSubtotal)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#858585]">
                  Shipping and promotional codes calculated at checkout.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    navigate('checkout');
                  }}
                  className="mt-5 w-full py-3.5 px-6 bg-[#111111] text-white text-xs font-semibold tracking-[0.2em] uppercase hover:bg-[#B99A63] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
