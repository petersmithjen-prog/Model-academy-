import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Image as ImageIcon } from 'lucide-react';
import { siteContent } from '../content';
import type { Language } from '../types';
import { ResilientImage } from './ResilientImage';

interface CampusSliderSectionProps {
  lang: Language;
}

export function CampusSliderSection({ lang }: CampusSliderSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const slides = siteContent.campus.slides;
  const [activeSlide, setActiveSlide] = useState(0);

  const scrollToIndex = (index: number) => {
    const clamped = Math.max(0, Math.min(index, slides.length - 1));
    setActiveSlide(clamped);
    const container = scrollRef.current;
    if (!container) return;
    const child = container.children[clamped] as HTMLElement | undefined;
    if (child) {
      container.scrollTo({
        left: child.offsetLeft,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      });
    }
  };

  const handleScroll = () => {
    const container = scrollRef.current;
    if (!container) return;
    const children = Array.from(container.children) as HTMLElement[];
    const currentLeft = container.scrollLeft;
    let closestIdx = 0;
    let minDist = Infinity;
    children.forEach((child, idx) => {
      const dist = Math.abs(child.offsetLeft - currentLeft);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });
    setActiveSlide(closestIdx);
  };

  return (
    <section id="campus" className="bg-[#0B0B0C] text-white py-24 sm:py-32 overflow-hidden">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        {/* Top Row: Title + Slider Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div>
            <p className="text-xs sm:text-sm font-medium text-zinc-400 tracking-wide">
              {siteContent.campus.sectionLabel[lang]}
            </p>
            <h2
              className={`mt-3 font-light tracking-[-0.035em] text-zinc-200 max-w-2xl text-balance ${
                lang === 'en'
                  ? 'lowercase text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.04]'
                  : 'text-[clamp(1.85rem,3.8vw,3rem)] leading-[1.15]'
              }`}
            >
              {siteContent.campus.headline[lang]}
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToIndex(activeSlide - 1)}
              disabled={activeSlide === 0}
              aria-label={siteContent.campus.prevLabel[lang]}
              className="w-11 h-11 rounded-full border border-white/25 inline-flex items-center justify-center text-white hover:border-[#D4F53C] hover:text-[#D4F53C] disabled:opacity-35 disabled:hover:border-white/25 disabled:hover:text-white transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToIndex(activeSlide + 1)}
              disabled={activeSlide === slides.length - 1}
              aria-label={siteContent.campus.nextLabel[lang]}
              className="w-11 h-11 rounded-full border border-white/25 inline-flex items-center justify-center text-white hover:border-[#D4F53C] hover:text-[#D4F53C] disabled:opacity-35 disabled:hover:border-white/25 disabled:hover:text-white transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Slider */}
        {slides.length === 0 ? (
          <div className="rounded-2xl border border-white/10 p-12 text-center text-zinc-400">
            No campus images configured.
          </div>
        ) : (
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            tabIndex={0}
            aria-label={siteContent.campus.sectionLabel[lang]}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                scrollToIndex(activeSlide + 1);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                scrollToIndex(activeSlide - 1);
              }
            }}
            className="flex gap-5 sm:gap-7 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4F53C] rounded-2xl"
          >
            {slides.map((slide, idx) => (
              <article
                key={slide.id}
                className="snap-start shrink-0 w-[85vw] sm:w-[68vw] md:w-[54vw] lg:w-[46vw] xl:w-[42vw] flex flex-col"
              >
                <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden border border-white/10 bg-zinc-900">
                  <ResilientImage
                    src={slide.src}
                    alt={slide.alt[lang]}
                    loading="lazy"
                    objectPosition={slide.objectPosition}
                    className="w-full h-full"
                    fallback={
                      <div
                        className="w-full h-full flex flex-col justify-between p-6 sm:p-8"
                        style={{ background: slide.placeholderGradient }}
                      >
                        <div className="flex items-center justify-between text-xs text-zinc-400">
                          <span className="tabular-nums">0{idx + 1}</span>
                          <ImageIcon className="w-4 h-4 text-zinc-500" aria-hidden="true" />
                        </div>
                        <div className="max-w-sm">
                          <p className="text-lg sm:text-xl font-light text-zinc-200">
                            {slide.label[lang]}
                          </p>
                          <p className="mt-1 text-xs text-zinc-400">
                            {slide.alt[lang]}
                          </p>
                        </div>
                      </div>
                    }
                  />
                </div>

                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h3 className="text-lg sm:text-xl font-medium text-white">
                    {slide.label[lang]}
                  </h3>
                  <span className="text-xs text-[#D4F53C] tabular-nums shrink-0">
                    0{idx + 1} / 0{slides.length}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed max-w-lg">
                  {slide.caption[lang]}
                </p>
              </article>
            ))}
          </div>
        )}

        {/* Slide Indicator Bar */}
        {slides.length > 1 && (
          <div className="mt-6 flex items-center gap-2">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                aria-label={slide.label[lang]}
                onClick={() => scrollToIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] ${
                  activeSlide === idx
                    ? 'w-10 bg-[#D4F53C]'
                    : 'w-4 bg-white/20 hover:bg-white/40'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
