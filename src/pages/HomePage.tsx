import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Star,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  AnimatedBrandReveal,
  LineReveal,
  LUXURY_EASE,
  SectionReveal,
  WordReveal,
} from '../components/MotionSystem';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';

interface HomePageProps {
  introDone: boolean;
}

export const HomePage: React.FC<HomePageProps> = ({ introDone }) => {
  const {
    products,
    categories,
    collections,
    siteSettings,
    reviews,
    navigate,
    refreshStorefront,
    customer,
    customerToken,
  } = useStore();

  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.14]);
  const heroImageY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);

  const featuredProducts = useMemo(() => {
    const featured = products.filter((p) => p.isFeatured);
    const pool = featured.length > 0 ? featured : products;
    // Select up to 9 featured items spread across departments
    const seenCat = new Set<string>();
    const diverse: typeof pool = [];
    for (const item of pool) {
      if (!seenCat.has(item.category)) {
        seenCat.add(item.category);
        diverse.push(item);
      }
      if (diverse.length === 9) break;
    }
    if (diverse.length < 9) {
      for (const item of pool) {
        if (!diverse.some((d) => d.id === item.id)) {
          diverse.push(item);
        }
        if (diverse.length === 9) break;
      }
    }
    return diverse;
  }, [products]);

  const [reviewIdx, setReviewIdx] = useState(0);
  const [composerOpen, setComposerOpen] = useState(false);
  const [revProductId, setRevProductId] = useState(products[0]?.id || '');
  const [revName, setRevName] = useState(customer?.name || '');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revError, setRevError] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<
    'idle' | 'loading' | 'success' | 'error'
  >('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  const activeReview = reviews[reviewIdx % Math.max(1, reviews.length)];

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevError('');
    setRevSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(customerToken ? { Authorization: `Bearer ${customerToken}` } : {}),
        },
        body: JSON.stringify({
          productId: revProductId || products[0]?.id,
          customerName: revName,
          rating: revRating,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit review.');
      await refreshStorefront();
      setReviewIdx(0);
      setRevComment('');
      setComposerOpen(false);
    } catch (err) {
      setRevError(
        err instanceof Error ? err.message : 'Unable to submit review.'
      );
    } finally {
      setRevSubmitting(false);
    }
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterStatus('loading');
    setNewsletterMsg('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Subscription failed.');
      setNewsletterStatus('success');
      setNewsletterMsg(data.message);
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterStatus('error');
      setNewsletterMsg(
        err instanceof Error ? err.message : 'Please try again.'
      );
    }
  };

  return (
    <main className="bg-white text-[#171717]">
      {/* =========================================================
          1. CINEMATIC HERO SECTION
      ========================================================= */}
      <section
        ref={heroRef}
        className="relative min-h-[92vh] lg:min-h-screen w-full overflow-hidden bg-[#111111] flex items-end"
      >
        {/* Background campaign visual with subtle parallax + scale */}
        <motion.div
          style={{ scale: heroImageScale, y: heroImageY }}
          initial={{ opacity: 0.4, scale: 1.09 }}
          animate={introDone ? { opacity: 1, scale: 1.03 } : undefined}
          transition={{ duration: 1.4, ease: LUXURY_EASE }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src={siteSettings.heroImageUrl}
            alt="NEXORA Signature Campaign"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        </motion.div>

        {/* Measured editorial contrast scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/38 to-black/30"
        />

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-14 sm:pb-20 pt-36">
          <div className="max-w-3xl text-white">
            {/* Letter-by-letter brand reveal */}
            <div className="text-xs sm:text-sm tracking-[0.3em] uppercase text-[#B99A63] mb-4">
              {introDone && (
                <AnimatedBrandReveal
                  text={siteSettings.brandName || 'NEXORA'}
                  delay={0.05}
                />
              )}
            </div>

            {/* Word-by-word Main Hero Heading */}
            <WordReveal
              text={siteSettings.heroHeading}
              as="h1"
              inView={false}
              ready={introDone}
              delay={0.22}
              stagger={0.09}
              duration={0.72}
              className="font-display text-4xl sm:text-5xl lg:text-[64px] font-semibold tracking-tight leading-[1.06] text-white"
            />

            {/* Description reveal after heading */}
            <LineReveal
              inView={false}
              ready={introDone}
              delay={0.62}
              className="mt-5 text-base sm:text-lg text-white/82 max-w-xl leading-relaxed"
            >
              <p>{siteSettings.heroDescription}</p>
            </LineReveal>

            {/* CTA Buttons slide upward after text */}
            <LineReveal
              inView={false}
              ready={introDone}
              delay={0.82}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={() => navigate('collections')}
                className="px-7 py-3.5 bg-white text-[#111111] hover:bg-[#B99A63] hover:text-white text-xs font-semibold tracking-[0.2em] uppercase transition-colors inline-flex items-center gap-2.5 whitespace-nowrap"
              >
                <span>{siteSettings.heroPrimaryCta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate('shop')}
                className="px-7 py-3.5 border border-white/45 text-white hover:bg-white hover:text-[#111111] text-xs font-semibold tracking-[0.2em] uppercase transition-colors whitespace-nowrap"
              >
                {siteSettings.heroSecondaryCta}
              </button>
            </LineReveal>
          </div>
        </div>
      </section>

      {/* Quick Wearable Department Bar */}
      <div className="border-b border-[#E5E5E0] bg-[#F5F5F3]/75">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-4 flex items-center gap-6 overflow-x-auto">
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#858585] whitespace-nowrap shrink-0">
            Departments
          </span>
          <div className="flex items-center gap-5">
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
                className="text-xs font-semibold uppercase tracking-[0.14em] text-[#171717] hover:text-[#B99A63] transition-colors whitespace-nowrap shrink-0"
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* =========================================================
          2. EDITORIAL PRODUCT CATEGORIES
      ========================================================= */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#858585] mb-3">
              {siteSettings.categoriesKicker || 'Departments'}
            </p>
            <WordReveal
              text={siteSettings.categoriesHeading || 'CURATED FOR YOUR LIFESTYLE.'}
              as="h2"
              stagger={0.075}
              className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-[#111111]"
            />
          </div>
          <button
            type="button"
            onClick={() => navigate('categories')}
            className="text-xs font-semibold uppercase tracking-[0.18em] text-[#111111] hover:text-[#B99A63] inline-flex items-center gap-2 transition-colors self-start md:self-auto"
          >
            <span>All {categories.length} Departments</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {categories.map((cat, idx) => (
            <motion.button
              key={cat.id}
              type="button"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                duration: 0.55,
                delay: Math.min(idx * 0.05, 0.3),
                ease: LUXURY_EASE,
              }}
              onClick={() =>
                navigate('category', {
                  category: cat.name,
                  categorySlug: cat.slug,
                })
              }
              className="group relative text-left overflow-hidden bg-[#F5F5F3] transition-transform duration-300 hover:-translate-y-1"
            >
              <ProductVisual
                imageUrl={cat.imageUrl}
                alt={cat.name}
                aspect="4/3"
                imgClassName="transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="p-5 flex items-center justify-between gap-3 bg-[#F5F5F3]">
                <div className="min-w-0">
                  <h3 className="font-display text-base font-semibold text-[#111111]">
                    {cat.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#858585] truncate">
                    {cat.subtitle}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#111111] shrink-0 transition-transform duration-300 group-hover:translate-x-1.5 group-hover:text-[#B99A63]" />
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* =========================================================
          3. FEATURED SHOWCASE
      ========================================================= */}
      <section className="bg-[#F5F5F3]/55 border-y border-[#E5E5E0]/70">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#858585] mb-3">
                {siteSettings.featuredKicker || 'Curated Catalog · Featured Edit'}
              </p>
              <WordReveal
                text={siteSettings.featuredHeading || "EXPLORE WHAT'S TRENDING."}
                as="h2"
                stagger={0.085}
                className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-[#111111]"
              />
            </div>

            <div className="flex items-center gap-6 text-xs font-semibold uppercase tracking-[0.18em]">
              <button
                type="button"
                onClick={() => navigate('new-arrivals')}
                className="text-[#858585] hover:text-[#111111] transition-colors"
              >
                New Arrivals
              </button>
              <button
                type="button"
                onClick={() => navigate('shop')}
                className="text-[#111111] hover:text-[#B99A63] inline-flex items-center gap-2 transition-colors"
              >
                <span>Shop All</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          4. COLLECTIONS & ABOUT SPLIT EDITORIAL
      ========================================================= */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between bg-[#F5F5F3] p-8 sm:p-12">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#858585] mb-4">
                {siteSettings.editorialKicker || 'Seasonal Direction'}
              </p>
              <WordReveal
                text={siteSettings.editorialHeading || 'NEW SEASON. NEW POSSIBILITIES.'}
                as="h2"
                stagger={0.065}
                className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111]"
              />
              <LineReveal
                delay={0.3}
                className="mt-5 text-sm sm:text-base text-[#171717]/75 leading-relaxed max-w-lg"
              >
                <p>
                  {siteSettings.editorialDescription ||
                    collections[0]?.description ||
                    'Each release pairs architectural silhouettes with lasting natural materials.'}
                </p>
              </LineReveal>
            </div>

            <div className="mt-10 pt-8 border-t border-[#E5E5E0] space-y-4">
              {collections.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() =>
                    navigate('collections', { collectionId: col.id })
                  }
                  className="w-full py-3 flex items-center justify-between text-left group border-b border-transparent hover:border-[#111111]/15 transition-colors"
                >
                  <div>
                    <span className="font-display text-lg font-medium text-[#111111] group-hover:text-[#B99A63] transition-colors">
                      {col.title}
                    </span>
                    <p className="text-xs text-[#858585]">{col.subtitle}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#858585] group-hover:translate-x-1 group-hover:text-[#111111] transition-all" />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 relative overflow-hidden bg-[#111111] min-h-[380px]">
            <img
              src={
                siteSettings.philosophyImageUrl ||
                '/src/assets/images/product_leather_tote_1796214395979.jpg'
              }
              alt={`${siteSettings.brandName || 'NEXORA'} Craftsmanship`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
            <div className="absolute bottom-8 left-8 right-8 text-white">
              <p className="text-xs uppercase tracking-[0.2em] text-[#B99A63] mb-2">
                {siteSettings.philosophyKicker || 'Philosophy'}
              </p>
              <WordReveal
                text={
                  siteSettings.philosophyHeading ||
                  "MORE THAN SHOPPING. IT'S AN EXPERIENCE."
                }
                as="h3"
                stagger={0.055}
                className="font-display text-2xl sm:text-3xl font-semibold leading-tight"
              />
              <button
                type="button"
                onClick={() => navigate('about')}
                className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:text-[#B99A63] transition-colors"
              >
                <span>Read Our Story</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          5. CUSTOMER REVIEWS CAROUSEL
      ========================================================= */}
      <section className="bg-[#F5F5F3] border-y border-[#E5E5E0]">
        <SectionReveal className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#858585] mb-3">
                {siteSettings.reviewsKicker || 'Client Perspectives'}
              </p>
              <WordReveal
                text={siteSettings.reviewsHeading || 'THE ART OF BETTER SHOPPING.'}
                as="h2"
                stagger={0.07}
                className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-[#111111]"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setComposerOpen((v) => !v)}
                className="px-4 py-2.5 border border-[#111111]/25 text-xs font-semibold uppercase tracking-[0.16em] text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
              >
                {composerOpen ? 'Close Form' : 'Write a Review'}
              </button>
              <button
                type="button"
                onClick={() =>
                  setReviewIdx((i) =>
                    i === 0 ? reviews.length - 1 : i - 1
                  )
                }
                aria-label="Previous review"
                className="p-2.5 border border-[#111111]/20 hover:bg-[#111111] hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setReviewIdx((i) => (i + 1) % reviews.length)}
                aria-label="Next review"
                className="p-2.5 border border-[#111111]/20 hover:bg-[#111111] hover:text-white transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {composerOpen && (
            <form
              onSubmit={handleReviewSubmit}
              className="mb-10 bg-white p-6 sm:p-8 border border-[#E5E5E0] grid grid-cols-1 md:grid-cols-12 gap-4"
            >
              <div className="md:col-span-4">
                <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                  Product
                </label>
                <select
                  value={revProductId}
                  onChange={(e) => setRevProductId(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm bg-white focus:outline-none focus:border-[#111111]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-4">
                <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  required
                  placeholder="Full name"
                  className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div className="md:col-span-4">
                <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                  Rating
                </label>
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm bg-white focus:outline-none focus:border-[#111111]"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-12">
                <label className="block text-xs uppercase tracking-[0.14em] text-[#858585] mb-1.5">
                  Your Experience
                </label>
                <textarea
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  required
                  placeholder="Share honest impressions of materials, sizing, and delivery..."
                  className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
              {revError && (
                <p className="md:col-span-12 text-xs text-rose-600">{revError}</p>
              )}
              <div className="md:col-span-12 flex justify-end">
                <button
                  type="submit"
                  disabled={revSubmitting}
                  className="px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#B99A63] transition-colors"
                >
                  {revSubmitting ? 'Publishing...' : 'Submit Review'}
                </button>
              </div>
            </form>
          )}

          {activeReview && (
            <div className="overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeReview.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.38, ease: LUXURY_EASE }}
                  className="bg-white p-8 sm:p-12 border border-[#E5E5E0] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                >
                  <div className="lg:col-span-8">
                    <div className="flex items-center gap-1 text-[#B99A63] mb-5">
                      {Array.from({ length: activeReview.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#B99A63]" />
                      ))}
                    </div>
                    <blockquote className="font-display text-xl sm:text-2xl font-medium text-[#111111] leading-relaxed">
                      &ldquo;{activeReview.comment}&rdquo;
                    </blockquote>
                  </div>

                  <div className="lg:col-span-4 lg:border-l lg:border-[#E5E5E0] lg:pl-8 space-y-2">
                    <p className="font-display text-base font-semibold text-[#111111]">
                      {activeReview.customerName}
                    </p>
                    <p className="text-xs uppercase tracking-[0.14em] text-[#858585]">
                      {activeReview.productName}
                    </p>
                    <p className="text-xs text-[#858585]">
                      {activeReview.verifiedPurchase
                        ? 'Verified Order'
                        : activeReview.isSamplePreview
                          ? 'Sample Preview'
                          : 'Customer Submission'}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </SectionReveal>
      </section>

      {/* =========================================================
          6. NEWSLETTER SECTION
      ========================================================= */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-24">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-xs uppercase tracking-[0.22em] text-[#858585] mb-3">
            {siteSettings.newsletterKicker || 'Private Dispatch'}
          </p>
          <WordReveal
            text={siteSettings.newsletterHeading || "STAY AHEAD OF WHAT'S NEXT."}
            as="h2"
            stagger={0.07}
            className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-[#111111]"
          />
          <LineReveal
            delay={0.28}
            className="mt-4 text-sm sm:text-base text-[#858585]"
          >
            <p>
              {siteSettings.newsletterDescription ||
                'Receive early invitations to limited seasonal drops, studio restocks, and private client privileges.'}
            </p>
          </LineReveal>

          <form
            onSubmit={handleNewsletter}
            className="mt-8 flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
          >
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              required
              placeholder="Enter your email address"
              className="flex-1 px-4 py-3.5 border border-[#E5E5E0] text-sm text-[#171717] focus:outline-none focus:border-[#111111]"
            />
            <button
              type="submit"
              disabled={newsletterStatus === 'loading'}
              className="px-7 py-3.5 bg-[#111111] hover:bg-[#B99A63] text-white text-xs font-semibold uppercase tracking-[0.2em] transition-colors whitespace-nowrap inline-flex items-center justify-center gap-2"
            >
              {newsletterStatus === 'success' ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Subscribed</span>
                </>
              ) : (
                <span>Subscribe</span>
              )}
            </button>
          </form>

          {newsletterMsg && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-3 text-xs ${
                newsletterStatus === 'error'
                  ? 'text-rose-600'
                  : 'text-[#111111]'
              }`}
            >
              {newsletterMsg}
            </motion.p>
          )}
        </div>
      </section>
    </main>
  );
};
