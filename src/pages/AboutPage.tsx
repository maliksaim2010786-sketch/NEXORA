import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  LineReveal,
  SectionReveal,
  WordReveal,
} from '../components/MotionSystem';
import { useStore } from '../context/StoreContext';

export const AboutPage: React.FC = () => {
  const { navigate, siteSettings } = useStore();

  return (
    <main className="bg-white min-h-screen pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="max-w-4xl pb-16 border-b border-[#E5E5E0]">
          <p className="text-xs uppercase tracking-[0.22em] text-[#858585] mb-4">
            {siteSettings.aboutHeroKicker || `About ${siteSettings.brandName || 'NEXORA'}`}
          </p>
          <WordReveal
            text={
              siteSettings.aboutHeroHeading ||
              "MORE THAN SHOPPING. IT'S AN EXPERIENCE."
            }
            as="h1"
            inView={false}
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#111111] leading-[1.08]"
          />
          <LineReveal
            inView={false}
            delay={0.35}
            className="mt-6 text-base sm:text-lg text-[#171717]/75 leading-relaxed max-w-2xl"
          >
            <p>{siteSettings.aboutIntroText}</p>
          </LineReveal>
        </div>

        <SectionReveal className="py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 overflow-hidden bg-[#F5F5F3]">
            <img
              src={
                siteSettings.aboutImageUrl ||
                '/src/assets/images/hero_nexora_campaign_1796214394130.jpg'
              }
              alt={`${siteSettings.brandName || 'NEXORA'} Studio Curated Objects`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover min-h-[340px]"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-8">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#111111]">
                {siteSettings.aboutMissionTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#171717]/75 leading-relaxed">
                {siteSettings.aboutMissionText}
              </p>
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-[#111111]">
                {siteSettings.aboutVisionTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#171717]/75 leading-relaxed">
                {siteSettings.aboutVisionText}
              </p>
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-[#111111]">
                {siteSettings.aboutQualityTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#171717]/75 leading-relaxed">
                {siteSettings.aboutQualityText}
              </p>
            </div>
          </div>
        </SectionReveal>

        <SectionReveal className="bg-[#111111] text-white p-10 sm:p-16 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#B99A63] mb-2">
              Explore the Archive
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">
              {siteSettings.aboutCtaHeading || siteSettings.tagline}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="px-7 py-4 bg-white text-[#111111] hover:bg-[#B99A63] hover:text-white text-xs font-semibold uppercase tracking-[0.2em] inline-flex items-center gap-2 transition-colors self-start md:self-auto"
          >
            <span>Enter Storefront</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </SectionReveal>
      </div>
    </main>
  );
};
