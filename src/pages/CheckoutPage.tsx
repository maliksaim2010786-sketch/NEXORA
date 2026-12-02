import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Lock,
  Truck,
} from 'lucide-react';
import { WordReveal } from '../components/MotionSystem';
import { ProductVisual } from '../components/ProductVisual';
import { formatPKR, useStore } from '../context/StoreContext';
import type { Order, PaymentMethod } from '../types';

const PAKISTAN_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Sialkot',
];

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    clearCart,
    navigate,
    customer,
    customerToken,
    siteSettings,
    refreshStorefront,
    refreshCustomerProfile,
  } = useStore();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [customerName, setCustomerName] = useState(customer?.name || '');
  const [customerEmail, setCustomerEmail] = useState(customer?.email || '');
  const [customerPhone, setCustomerPhone] = useState(customer?.phone || '');

  const defaultAddr = customer?.addresses[0];
  const [addressLine, setAddressLine] = useState(defaultAddr?.addressLine || '');
  const [city, setCity] = useState(defaultAddr?.city || 'Lahore');
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode || '');

  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>(
    'standard'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [paymentReference, setPaymentReference] = useState('');

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountAmount: number;
    discountPercent: number;
  } | null>(null);
  const [promoMsg, setPromoMsg] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const freeThreshold = Number(siteSettings.freeShippingThreshold ?? 25000);
  const stdFee = Number(siteSettings.standardShippingFee ?? 450);
  const expFee = Number(siteSettings.expressShippingFee ?? 1200);
  const shippingFee =
    shippingMethod === 'express'
      ? expFee
      : cartSubtotal >= freeThreshold
        ? 0
        : stdFee;
  const discountAmount = appliedPromo?.discountAmount || 0;
  const grandTotal = Math.max(0, cartSubtotal - discountAmount + shippingFee);

  const handleApplyPromo = async () => {
    setPromoMsg('');
    if (!promoInput.trim()) return;
    try {
      const res = await fetch('/api/promo/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoInput, subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid promo code.');
      setAppliedPromo({
        code: data.code,
        discountAmount: data.discountAmount,
        discountPercent: data.discountPercent,
      });
      setPromoMsg(`${data.code} applied (-${data.discountPercent}%).`);
    } catch (err) {
      setAppliedPromo(null);
      setPromoMsg(
        err instanceof Error ? err.message : 'Unable to apply code.'
      );
    }
  };

  const handlePlaceOrder = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(customerToken ? { Authorization: `Bearer ${customerToken}` } : {}),
        },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress: { addressLine, city, postalCode },
          shippingMethod,
          paymentMethod,
          paymentReference,
          promoCode: appliedPromo?.code || '',
          items: cart.map((c) => ({
            productId: c.product.id,
            quantity: c.quantity,
            color: c.color,
            size: c.size,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order placement failed.');
      setConfirmedOrder(data.order);
      clearCart();
      await refreshStorefront();
      if (customerToken) await refreshCustomerProfile();
      setStep(5);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not complete order.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0 && step !== 5) {
    return (
      <main className="bg-white min-h-screen pt-32 pb-24 px-5 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#111111]">
          Your bag is empty.
        </h1>
        <p className="mt-3 text-sm text-[#858585]">
          Add items from the catalog before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="mt-6 px-7 py-3.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.2em]"
        >
          Return to Shop
        </button>
      </main>
    );
  }

  return (
    <main className="bg-white min-h-screen pt-28 pb-24">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="border-b border-[#E5E5E0] pb-8 mb-10">
          <p className="text-xs uppercase tracking-[0.22em] text-[#858585] mb-2">
            {siteSettings.brandName || 'NEXORA'} Checkout
          </p>
          <WordReveal
            text={
              step === 5 ? 'ORDER CONFIRMED.' : 'COMPLETE YOUR ACQUISITION.'
            }
            as="h1"
            inView={false}
            className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111]"
          />

          <div className="mt-8 grid grid-cols-5 gap-2 text-xs">
            {[
              '01. Customer',
              '02. Address',
              '03. Delivery',
              '04. Payment',
              '05. Receipt',
            ].map((label, idx) => {
              const stepNum = (idx + 1) as 1 | 2 | 3 | 4 | 5;
              const active = step === stepNum;
              const done = step > stepNum;
              return (
                <div
                  key={label}
                  className={`pt-2.5 border-t-2 transition-colors ${
                    active
                      ? 'border-[#111111] text-[#111111] font-semibold'
                      : done
                        ? 'border-[#B99A63] text-[#171717]'
                        : 'border-[#E5E5E0] text-[#858585]'
                  }`}
                >
                  <span className="truncate block">{label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {step === 5 && confirmedOrder ? (
          <div className="bg-[#F5F5F3] p-8 sm:p-12 border border-[#E5E5E0] max-w-3xl mx-auto">
            <div className="flex items-center gap-3 text-[#111111]">
              <CheckCircle2 className="w-7 h-7 text-[#B99A63]" />
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#858585]">
                  Order Reference
                </p>
                <h2 className="font-display text-2xl font-semibold font-mono-tabular">
                  {confirmedOrder.orderNumber} — Confirmed
                </h2>
              </div>
            </div>

            <p className="mt-4 text-sm text-[#171717]/80">
              Thank you, {confirmedOrder.customerName}. A summary has been
              recorded for {confirmedOrder.customerEmail}.
              {confirmedOrder.paymentMethod === 'bank_transfer'
                ? ' Our finance studio will verify your IBFT reference prior to dispatch.'
                : ' Cash on Delivery will be collected upon courier arrival.'}
            </p>

            <div className="mt-8 bg-white p-6 border border-[#E5E5E0] space-y-4">
              {confirmedOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.color}-${item.size}`}
                  className="flex items-center justify-between text-sm"
                >
                  <div>
                    <span className="font-medium text-[#111111]">
                      {item.name}
                    </span>
                    <span className="text-[#858585]"> × {item.quantity}</span>
                  </div>
                  <span className="tabular-nums font-medium">
                    {formatPKR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="pt-4 border-t border-[#E5E5E0] space-y-1.5 text-sm">
                <div className="flex justify-between text-[#858585]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">
                    {formatPKR(confirmedOrder.subtotal)}
                  </span>
                </div>
                {confirmedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-[#B99A63]">
                    <span>Discount ({confirmedOrder.promoCode})</span>
                    <span className="tabular-nums">
                      -{formatPKR(confirmedOrder.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#858585]">
                  <span>Shipping ({confirmedOrder.shippingMethod})</span>
                  <span className="tabular-nums">
                    {confirmedOrder.shippingFee === 0
                      ? 'Complimentary'
                      : formatPKR(confirmedOrder.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E5E5E0] font-semibold text-base text-[#111111]">
                  <span>Grand Total</span>
                  <span className="tabular-nums">
                    {formatPKR(confirmedOrder.total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => navigate('account')}
                className="px-6 py-3.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.18em]"
              >
                Track Order Status
              </button>
              <button
                type="button"
                onClick={() => navigate('shop')}
                className="px-6 py-3.5 border border-[#111111] text-[#111111] text-xs font-semibold uppercase tracking-[0.18em]"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-7 space-y-6">
              {step === 1 && (
                <div className="border border-[#E5E5E0] p-6 sm:p-8 space-y-5">
                  <h2 className="font-display text-xl font-semibold text-[#111111]">
                    Step 1 — Customer Information
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        required
                        placeholder="e.g. Ayesha Khan"
                        className="w-full px-4 py-3 border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          required
                          placeholder="name@example.com"
                          className="w-full px-4 py-3 border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                          Phone Number (Pakistan)
                        </label>
                        <input
                          type="tel"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          required
                          placeholder="+92 300 1234567"
                          className="w-full px-4 py-3 border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                        />
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        !customerName.trim() ||
                        !customerEmail.trim() ||
                        !customerPhone.trim()
                      ) {
                        setError('Please complete all customer fields.');
                        return;
                      }
                      setError('');
                      setStep(2);
                    }}
                    className="px-7 py-3.5 bg-[#111111] hover:bg-[#B99A63] text-white text-xs font-semibold uppercase tracking-[0.18em] inline-flex items-center gap-2 transition-colors"
                  >
                    <span>Continue to Address</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="border border-[#E5E5E0] p-6 sm:p-8 space-y-5">
                  <h2 className="font-display text-xl font-semibold text-[#111111]">
                    Step 2 — Shipping Address
                  </h2>

                  {customer && customer.addresses.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#858585]">
                        Saved Addresses
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {customer.addresses.map((addr) => (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() => {
                              setAddressLine(addr.addressLine);
                              setCity(addr.city);
                              setPostalCode(addr.postalCode);
                            }}
                            className="px-3.5 py-2 text-xs bg-[#F5F5F3] hover:bg-[#111111] hover:text-white transition-colors"
                          >
                            {addr.label} · {addr.city}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                        Complete Street Address
                      </label>
                      <input
                        type="text"
                        value={addressLine}
                        onChange={(e) => setAddressLine(e.target.value)}
                        required
                        placeholder="House / Suite, Street, Sector or Phase"
                        className="w-full px-4 py-3 border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                          City
                        </label>
                        <select
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full px-4 py-3 border border-[#E5E5E0] text-sm bg-white focus:outline-none focus:border-[#111111]"
                        >
                          {PAKISTAN_CITIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                          Postal Code
                        </label>
                        <input
                          type="text"
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                          required
                          placeholder="e.g. 54660"
                          className="w-full px-4 py-3 border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-5 py-3.5 border border-[#E5E5E0] text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-2"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          !addressLine.trim() ||
                          !city.trim() ||
                          !postalCode.trim()
                        ) {
                          setError(
                            'Please enter your complete address and postal code.'
                          );
                          return;
                        }
                        setError('');
                        setStep(3);
                      }}
                      className="px-7 py-3.5 bg-[#111111] hover:bg-[#B99A63] text-white text-xs font-semibold uppercase tracking-[0.18em] inline-flex items-center gap-2 transition-colors"
                    >
                      <span>Continue to Shipping</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="border border-[#E5E5E0] p-6 sm:p-8 space-y-5">
                  <h2 className="font-display text-xl font-semibold text-[#111111]">
                    Step 3 — Shipping Method
                  </h2>

                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => setShippingMethod('standard')}
                      className={`w-full p-5 border text-left flex items-center justify-between transition-colors ${
                        shippingMethod === 'standard'
                          ? 'border-[#111111] bg-[#F5F5F3]/70'
                          : 'border-[#E5E5E0]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Truck className="w-5 h-5 mt-0.5 text-[#111111]" />
                        <div>
                          <p className="font-semibold text-sm text-[#111111]">
                            Standard Insured Courier (3–5 Business Days)
                          </p>
                          <p className="text-xs text-[#858585]">
                            Complimentary on orders above {formatPKR(freeThreshold)}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold tabular-nums">
                        {cartSubtotal >= freeThreshold ? 'Free' : formatPKR(stdFee)}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShippingMethod('express')}
                      className={`w-full p-5 border text-left flex items-center justify-between transition-colors ${
                        shippingMethod === 'express'
                          ? 'border-[#111111] bg-[#F5F5F3]/70'
                          : 'border-[#E5E5E0]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Truck className="w-5 h-5 mt-0.5 text-[#B99A63]" />
                        <div>
                          <p className="font-semibold text-sm text-[#111111]">
                            Express Priority Air Courier (1–2 Business Days)
                          </p>
                          <p className="text-xs text-[#858585]">
                            Signature handover across major Pakistani cities
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold tabular-nums">
                        {formatPKR(expFee)}
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-5 py-3.5 border border-[#E5E5E0] text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-2"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className="px-7 py-3.5 bg-[#111111] hover:bg-[#B99A63] text-white text-xs font-semibold uppercase tracking-[0.18em] inline-flex items-center gap-2 transition-colors"
                    >
                      <span>Continue to Payment</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="border border-[#E5E5E0] p-6 sm:p-8 space-y-5">
                  <h2 className="font-display text-xl font-semibold text-[#111111]">
                    Step 4 — Payment Method (Pakistan)
                  </h2>

                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`w-full p-5 border text-left transition-colors ${
                        paymentMethod === 'cod'
                          ? 'border-[#111111] bg-[#F5F5F3]/70'
                          : 'border-[#E5E5E0]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-[#111111]">
                          Cash on Delivery (COD)
                        </span>
                        <span className="text-xs text-[#B99A63] font-medium">
                          Available Nationwide
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#858585]">
                        Pay {formatPKR(grandTotal)} in cash upon inspection and
                        courier delivery.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('bank_transfer')}
                      className={`w-full p-5 border text-left transition-colors ${
                        paymentMethod === 'bank_transfer'
                          ? 'border-[#111111] bg-[#F5F5F3]/70'
                          : 'border-[#E5E5E0]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-[#111111] inline-flex items-center gap-2">
                          <Building2 className="w-4 h-4" />
                          Bank Transfer (IBFT / Direct Deposit)
                        </span>
                        <span className="text-xs text-[#858585]">
                          Manual Verification
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#858585]">
                        Transfer via IBFT and enter your bank reference ID below.
                      </p>
                    </button>

                    {paymentMethod === 'bank_transfer' && (
                      <div className="p-5 bg-[#F5F5F3] border border-[#E5E5E0] space-y-3 text-xs">
                        <p className="font-semibold text-[#111111]">
                          {siteSettings.brandName || 'NEXORA'} Studio Treasury Account
                        </p>
                        <p className="text-[#171717]">
                          {siteSettings.bankAccountDetails}
                        </p>
                        <div>
                          <label className="block uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                            IBFT Reference / Transaction ID
                          </label>
                          <input
                            type="text"
                            value={paymentReference}
                            onChange={(e) => setPaymentReference(e.target.value)}
                            placeholder="Enter 4+ character bank reference ID"
                            className="w-full px-3.5 py-2.5 bg-white border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                          />
                        </div>
                      </div>
                    )}

                    <div className="p-4 border border-dashed border-[#E5E5E0] bg-[#F5F5F3]/40 opacity-75">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#171717] inline-flex items-center gap-2">
                          <Lock className="w-3.5 h-3.5 text-[#858585]" />
                          JazzCash / EasyPaisa / Card Gateway
                        </span>
                        <span className="text-[#858585]">
                          Gateway Credentials Not Configured
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#858585]">
                        Instant mobile wallet payments require live merchant
                        gateway keys on the server. Use COD or Bank IBFT.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="px-5 py-3.5 border border-[#E5E5E0] text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-2"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handlePlaceOrder}
                      className="flex-1 py-4 px-7 bg-[#111111] hover:bg-[#B99A63] disabled:bg-[#858585] text-white text-xs font-semibold uppercase tracking-[0.2em] transition-colors"
                    >
                      {submitting
                        ? 'Confirming Order...'
                        : `Confirm Order · ${formatPKR(grandTotal)}`}
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <p className="text-xs text-rose-600 font-medium">{error}</p>
              )}
            </div>

            <aside className="lg:col-span-5 bg-[#F5F5F3] p-6 sm:p-8 border border-[#E5E5E0] space-y-6">
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-[#111111]">
                Order Summary
              </h2>

              <div className="divide-y divide-[#E5E5E0] max-h-80 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.key} className="py-3.5 flex items-center gap-3.5">
                    <div className="w-16 shrink-0">
                      <ProductVisual
                        imageUrl={item.product.imageUrl}
                        alt={item.product.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#111111] truncate">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-[#858585]">
                        Qty {item.quantity}
                        {item.color ? ` · ${item.color}` : ''}
                      </p>
                    </div>
                    <span className="text-sm font-medium tabular-nums">
                      {formatPKR(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. NEXORA10)"
                    className="flex-1 px-3.5 py-2.5 bg-white border border-[#E5E5E0] text-xs focus:outline-none focus:border-[#111111]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="px-4 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.14em]"
                  >
                    Apply
                  </button>
                </div>
                {promoMsg && (
                  <p className="mt-1.5 text-xs text-[#171717]">{promoMsg}</p>
                )}
              </div>

              <div className="pt-4 border-t border-[#E5E5E0] space-y-2 text-sm">
                <div className="flex justify-between text-[#858585]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPKR(cartSubtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#B99A63]">
                    <span>Discount ({appliedPromo?.code})</span>
                    <span className="tabular-nums">
                      -{formatPKR(discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#858585]">
                  <span>Shipping</span>
                  <span className="tabular-nums">
                    {shippingFee === 0 ? 'Free' : formatPKR(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#E5E5E0] font-display text-lg font-semibold text-[#111111]">
                  <span>Grand Total</span>
                  <span className="tabular-nums">{formatPKR(grandTotal)}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
};
