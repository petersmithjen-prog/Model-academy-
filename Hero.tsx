import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { siteContent } from '../content';
import type { Language } from '../types';
import { ResilientImage } from './ResilientImage';

interface HeroProps {
  lang: Language;
  onOpenPortal: (source: 'login' | 'signup') => void;
}

export function Hero({ lang, onOpenPortal }: HeroProps) {
  const slides = siteContent.hero.slides;
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, siteContent.hero.slideDurationMs);

    return () => window.clearInterval(timer);
  }, [slides.length]);

  const currentSlide = slides[activeIndex];

  return (
    <section
      id="hero"
      className="relative min-h-[100dvh] w-full bg-[#0B0B0C] text-white overflow-hidden flex flex-col justify-end pb-16 sm:pb-24 pt-28"
    >
      {/* Background Slideshow */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="sync">
          {currentSlide && (
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: prefersReducedMotion ? 1 : 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 1.1, ease: 'easeInOut' }}
              className="absolute inset-0"
            >
              <ResilientImage
                src={currentSlide.src}
                alt={currentSlide.alt[lang]}
                loading="eager"
                objectPosition={currentSlide.objectPosition}
                className="w-full h-full"
                imgClassName="w-full h-full object-cover"
                fallback={
                  <div
                    className="w-full h-full relative"
                    style={{ background: currentSlide.placeholderGradient }}
                  >
                    {/* Subtle architectural grid lines on placeholder background */}
                    <div
                      className="absolute inset-0 opacity-[0.06]"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)',
                        backgroundSize: '72px 72px',
                      }}
                    />
                  </div>
                }
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Measured Dark Contrast Scrim */}
        <div aria-hidden="true" className="absolute inset-0 bg-[#0B0B0C]/35" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/75 to-[#0B0B0C]/55"
        />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="w-full"
        >
          <p className="text-xs sm:text-sm tracking-wide text-zinc-400 mb-4 sm:mb-6">
            {siteContent.hero.establishedTag[lang]}
          </p>

          <h1
            className={
              lang === 'en'
                ? 'uppercase font-extrabold tracking-[-0.03em] leading-[0.9] text-zinc-300 text-[clamp(3.35rem,17.5vw,6.25rem)] md:text-[clamp(4rem,10.6vw,10.5rem)] md:whitespace-nowrap drop-shadow-[0_2px_24px_rgba(0,0,0,0.45)]'
                : 'font-bold tracking-[-0.02em] leading-[1.02] md:leading-[0.95] text-zinc-300 text-[clamp(3.25rem,16vw,5.75rem)] md:text-[clamp(3.75rem,9.2vw,9.25rem)] md:whitespace-nowrap drop-shadow-[0_2px_24px_rgba(0,0,0,0.45)]'
            }
          >
            {(() => {
              const words = siteContent.hero.headlinePrefix[lang].split(' ');
              const firstWord = words[0] ?? '';
              const restWords = words.slice(1).join(' ');
              return (
                <>
                  <span className="block md:inline">{firstWord}</span>
                  {restWords && (
                    <>
                      <span className="hidden md:inline"> </span>
                      <span className="block md:inline">{restWords}</span>
                    </>
                  )}
                </>
              );
            })()}
            <span className="text-[#D4F53C]">{siteContent.hero.headlineDot}</span>
          </h1>

          <p className="mt-6 sm:mt-8 text-base sm:text-xl font-light text-zinc-300 max-w-xl leading-relaxed">
            {siteContent.hero.subtitle[lang]}
          </p>

          {/* Hero CTA Buttons */}
          <div className="mt-7 sm:mt-10 flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => onOpenPortal('login')}
              className="px-7 py-3.5 text-sm font-medium bg-[#D4F53C] text-[#0B0B0C] rounded-full hover:bg-[#e1fa67] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {siteContent.actions.login[lang]}
            </button>
            <button
              type="button"
              onClick={() => onOpenPortal('signup')}
              className="px-7 py-3.5 text-sm font-medium text-white border border-white/30 rounded-full hover:border-white hover:bg-white/5 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
            >
              {siteContent.actions.signup[lang]}
            </button>
          </div>
        </motion.div>

        {/* Slideshow Progress Dots & Active Slide Caption */}
        {slides.length > 0 && (
          <div className="mt-12 sm:mt-16 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5" role="tablist" aria-label="Hero slideshow">
              {slides.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={slide.alt[lang]}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4F53C] ${
                      isActive
                        ? 'w-8 bg-[#D4F53C]'
                        : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                );
              })}
            </div>

            {currentSlide && (
              <p className="text-xs text-zinc-400">
                {currentSlide.caption[lang]}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
