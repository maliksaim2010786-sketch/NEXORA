import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface CinematicIntroProps {
  onComplete: () => void;
  brandName?: string;
  tagline?: string;
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  onComplete,
  brandName = 'NEXORA',
  tagline = 'SHOP BEYOND ORDINARY.',
}) => {
  const prefersReduced = useReducedMotion();
  const [phase, setPhase] = useState<'enter' | 'tagline' | 'exit'>('enter');

  useEffect(() => {
    if (prefersReduced) {
      const t = setTimeout(onComplete, 450);
      return () => clearTimeout(t);
    }
    const t1 = setTimeout(() => setPhase('tagline'), 850);
    const t2 = setTimeout(() => setPhase('exit'), 2150);
    const t3 = setTimeout(() => onComplete(), 2750);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete, prefersReduced]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={
        phase === 'exit'
          ? { opacity: 0, scale: 1.04 }
          : { opacity: 1, scale: 1 }
      }
      transition={{ duration: 0.65, ease: LUXURY_EASE }}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#111111] text-white select-none overflow-hidden"
      aria-label={`${brandName} Cinematic Introduction`}
    >
      {/* Subtle architectural radial vignette */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(185, 154, 99, 0.16) 0%, rgba(17, 17, 17, 0) 62%)',
        }}
      />

      <div className="relative flex flex-col items-center px-6 text-center">
        {/* Step 2 & 3: Brand logo scale, opacity, letter-spacing & light sweep */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, letterSpacing: '0.44em' }}
          animate={{ opacity: 1, scale: 1, letterSpacing: '0.26em' }}
          transition={{ duration: 1.05, ease: LUXURY_EASE }}
          className="relative overflow-hidden py-2"
        >
          <span className="font-display text-4xl sm:text-6xl md:text-7xl font-semibold tracking-[0.26em] text-white">
            {brandName}
          </span>
          {/* Subtle light sweep across the logo */}
          <motion.span
            aria-hidden="true"
            initial={{ x: '-130%', opacity: 0 }}
            animate={{ x: '230%', opacity: [0, 0.85, 0] }}
            transition={{ duration: 1.15, delay: 0.45, ease: LUXURY_EASE }}
            className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-[#B99A63]/60 to-transparent skew-x-[-20deg]"
          />
        </motion.div>

        {/* Hairline accent divider */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.75, delay: 0.5, ease: LUXURY_EASE }}
          className="mt-4 h-px w-20 bg-[#B99A63]/70 origin-center"
        />

        {/* Step 4: Tagline reveal */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={
            phase === 'tagline' || phase === 'exit'
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 12 }
          }
          transition={{ duration: 0.6, ease: LUXURY_EASE }}
          className="mt-4 text-xs sm:text-sm tracking-[0.3em] text-[#F5F5F3]/80 uppercase"
        >
          {tagline}
        </motion.p>
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="absolute bottom-8 right-8 text-xs tracking-[0.2em] uppercase text-white/45 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99A63] px-3 py-2"
      >
        Skip Intro
      </button>
    </motion.div>
  );
};

interface AnimatedBrandRevealProps {
  text?: string;
  className?: string;
  delay?: number;
}

export const AnimatedBrandReveal: React.FC<AnimatedBrandRevealProps> = ({
  text = 'NEXORA',
  className = '',
  delay = 0.08,
}) => {
  const prefersReduced = useReducedMotion();
  const letters = text.split('');

  return (
    <span className={`inline-flex overflow-hidden ${className}`} aria-label={text}>
      {letters.map((char, idx) => (
        <motion.span
          key={`${char}-${idx}`}
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.55,
            delay: delay + idx * 0.055,
            ease: LUXURY_EASE,
          }}
          className="inline-block"
        >
          {char === ' ' ? '\u00A0' : char}
        </motion.span>
      ))}
    </span>
  );
};

interface WordRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  inView?: boolean;
  ready?: boolean;
}

export const WordReveal: React.FC<WordRevealProps> = ({
  text,
  as = 'h2',
  className = '',
  delay = 0,
  stagger = 0.07,
  duration = 0.65,
  inView = true,
  ready = true,
}) => {
  const prefersReduced = useReducedMotion();
  const words = text.trim().split(/\s+/);
  const Tag = motion[as];

  if (prefersReduced) {
    const PlainTag = as;
    return <PlainTag className={className}>{text}</PlainTag>;
  }

  return (
    <Tag
      className={`${className}`}
      style={{ textWrap: 'balance' }}
      initial="hidden"
      animate={!inView && ready ? 'visible' : undefined}
      whileInView={inView ? 'visible' : undefined}
      viewport={inView ? { once: true, amount: 0.15 } : undefined}
    >
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-bottom mr-[0.28em] last:mr-0 pb-[0.06em]"
        >
          <motion.span
            className="inline-block will-change-transform"
            variants={{
              hidden: { opacity: 0, y: '105%' },
              visible: {
                opacity: 1,
                y: '0%',
                transition: {
                  duration,
                  delay: delay + index * stagger,
                  ease: LUXURY_EASE,
                },
              },
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};

interface LineRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  inView?: boolean;
  ready?: boolean;
}

export const LineReveal: React.FC<LineRevealProps> = ({
  children,
  className = '',
  delay = 0.35,
  inView = true,
  ready = true,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      animate={!inView && ready ? { opacity: 1, y: 0 } : undefined}
      whileInView={inView ? { opacity: 1, y: 0 } : undefined}
      viewport={inView ? { once: true, amount: 0.15 } : undefined}
      transition={{ duration: 0.65, delay, ease: LUXURY_EASE }}
    >
      {children}
    </motion.div>
  );
};

interface SectionRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const SectionReveal: React.FC<SectionRevealProps> = ({
  children,
  className = '',
  delay = 0,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, delay, ease: LUXURY_EASE }}
    >
      {children}
    </motion.div>
  );
};

export { AnimatePresence };
