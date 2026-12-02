import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SectionReveal } from './MotionSystem';

export const Footer: React.FC = () => {
  const { navigate, route, categories, siteSettings } = useStore();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>(
    'idle'
  );
  const [feedback, setFeedback] = useState('');

  if (route === 'admin') {
    return null;
  }

  const handleFooterSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Subscription failed.');
      setStatus('done');
      setFeedback(data.message);
      setEmail('');
    } catch (err) {
      setStatus('error');
      setFeedback(
        err instanceof Error ? err.message : 'Unable to subscribe right now.'
      );
    }
  };

  return (
    <footer className="bg-[#111111] text-white border-t border-white/10">
      <SectionReveal className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Summary */}
          <div className="lg:col-span-4 space-y-5">
            <div>
              <span className="font-display text-2xl font-semibold tracking-[0.24em]">
                {siteSettings.brandName || 'NEXORA'}
              </span>
              <p className="mt-2 text-xs tracking-[0.22em] text-[#B99A63] uppercase">
                {siteSettings.tagline || 'SHOP BEYOND ORDINARY.'}
              </p>
            </div>
            <p className="text-sm text-white/65 leading-relaxed max-w-sm">
              {siteSettings.footerBio}
            </p>
            <div className="text-xs text-white/55 space-y-1">
              <p>Concierge: {siteSettings.conciergeEmail}</p>
              <p>{siteSettings.studioLocations}</p>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-white/50">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="hover:text-[#B99A63] transition-colors"
                >
                  Shop All
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('new-arrivals')}
                  className="hover:text-[#B99A63] transition-colors"
                >
                  New Arrivals
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('best-sellers')}
                  className="hover:text-[#B99A63] transition-colors"
                >
                  Best Sellers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('collections')}
                  className="hover:text-[#B99A63] transition-colors"
                >
                  Collections
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="hover:text-[#B99A63] transition-colors"
                >
                  About NEXORA
                </button>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-white/50">
              Departments
            </h3>
            <ul className="space-y-2 text-sm text-white/80">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('category', {
                        category: cat.name,
                        categorySlug: cat.slug,
                      })
                    }
                    className="hover:text-[#B99A63] transition-colors"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Client Support & Newsletter */}
          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-3">
              <h3 className="text-xs uppercase tracking-[0.2em] text-white/50">
                Client Services
              </h3>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/80">
                <button
                  type="button"
                  onClick={() => navigate('account')}
                  className="hover:text-[#B99A63] transition-colors"
                >
                  Order Tracking
                </button>
                <button
                  type="button"
                  onClick={() => navigate('account')}
                  className="hover:text-[#B99A63] transition-colors"
                >
                  Saved Addresses
                </button>
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="hover:text-[#B99A63] transition-colors"
                >
                  Admin Studio (CMS)
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-white/50 mb-3">
                Private Dispatch
              </p>
              <form
                onSubmit={handleFooterSubscribe}
                className="flex border-b border-white/25 focus-within:border-[#B99A63] transition-colors pb-2"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  required
                  className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  aria-label="Subscribe to newsletter"
                  className="pl-3 text-white/80 hover:text-[#B99A63] transition-colors"
                >
                  {status === 'done' ? (
                    <Check className="w-4 h-4 text-[#B99A63]" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </button>
              </form>
              {feedback && (
                <p
                  className={`mt-2 text-xs ${
                    status === 'error' ? 'text-rose-400' : 'text-[#B99A63]'
                  }`}
                >
                  {feedback}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} {siteSettings.brandName || 'NEXORA'}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Instagram</span>
            <span aria-hidden="true">·</span>
            <span>Editorial Journal</span>
            <span aria-hidden="true">·</span>
            <span>Cash on Delivery (PK) · Bank IBFT</span>
          </div>
        </div>
      </SectionReveal>
    </footer>
  );
};
