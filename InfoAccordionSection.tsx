import { useState } from 'react';
import { Plus } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { siteContent } from '../content';
import type { Language } from '../types';
import { ResilientImage } from './ResilientImage';

interface InfoAccordionSectionProps {
  lang: Language;
}

export function InfoAccordionSection({ lang }: InfoAccordionSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>('admissions');
  const prefersReducedMotion = useReducedMotion();

  const toggleRow = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="explore"
      className="relative bg-white text-[#0B0B0C] overflow-hidden py-24 sm:py-32"
    >
      {/* Soft yellow-lime gradient glow behind white section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 -right-24 w-[720px] h-[520px] rounded-full opacity-25 blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(212,245,60,0.7) 0%, rgba(212,245,60,0.15) 50%, rgba(255,255,255,0) 75%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <div className="mb-12 sm:mb-16">
          <p className="text-xs sm:text-sm font-medium text-zinc-500 tracking-wide">
            {siteContent.explore.sectionLabel[lang]}
          </p>
          <h2
            className={`mt-3 font-light tracking-[-0.035em] text-[#0B0B0C] max-w-3xl text-balance ${
              lang === 'en'
                ? 'lowercase text-[clamp(2rem,4.5vw,3.75rem)] leading-[1.04]'
                : 'text-[clamp(1.85rem,4vw,3.25rem)] leading-[1.15]'
            }`}
          >
            {siteContent.explore.headline[lang]}
          </h2>
        </div>

        <div className="border-t border-zinc-200">
          {siteContent.explore.rows.map((row, idx) => {
            const isOpen = expandedId === row.id;
            const panelId = `panel-${row.id}`;
            const buttonId = `accordion-btn-${row.id}`;

            return (
              <div key={row.id} className="border-b border-zinc-200">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleRow(row.id)}
                    className="w-full py-6 sm:py-8 flex items-center justify-between gap-4 sm:gap-8 text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0C] rounded-lg"
                  >
                    <div className="flex items-center gap-4 sm:gap-7 min-w-0">
                      {/* Small Thumbnail */}
                      <div className="w-16 h-12 sm:w-24 sm:h-16 rounded-xl overflow-hidden shrink-0 border border-zinc-200/80 bg-zinc-100">
                        <ResilientImage
                          src={row.thumbnailSrc}
                          alt={row.thumbnailAlt[lang]}
                          className="w-full h-full"
                          fallback={
                            <div
                              className="w-full h-full flex items-end justify-start p-2"
                              style={{ background: row.placeholderTone }}
                            >
                              <span className="text-[10px] font-medium text-[#D4F53C] tabular-nums">
                                0{idx + 1}
                              </span>
                            </div>
                          }
                        />
                      </div>

                      {/* Title & Subtitle */}
                      <div className="min-w-0">
                        <span
                          className={`block font-light tracking-[-0.025em] text-[#0B0B0C] group-hover:text-zinc-600 transition-colors ${
                            lang === 'en'
                              ? 'lowercase text-2xl sm:text-4xl'
                              : 'text-xl sm:text-3xl'
                          }`}
                        >
                          {row.title[lang]}
                        </span>
                        <span className="mt-1 block text-xs sm:text-sm text-zinc-500 truncate">
                          {row.subtitle[lang]}
                        </span>
                      </div>
                    </div>

                    {/* + Icon */}
                    <span
                      aria-hidden="true"
                      className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full border inline-flex items-center justify-center shrink-0 transition-all duration-200 ${
                        isOpen
                          ? 'bg-[#D4F53C] border-[#D4F53C] text-[#0B0B0C]'
                          : 'border-zinc-300 text-[#0B0B0C] group-hover:border-[#0B0B0C]'
                      }`}
                    >
                      <Plus
                        className={`w-5 h-5 transition-transform duration-200 ${
                          isOpen ? 'rotate-45' : 'rotate-0'
                        }`}
                      />
                    </span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                      animate={
                        prefersReducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }
                      }
                      exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.28,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="overflow-hidden"
                    >
                      <div className="pb-8 pt-2 sm:pl-[124px] pr-2 sm:pr-14">
                        {row.details.length === 0 ? (
                          <p className="text-sm text-zinc-500 py-4">
                            {row.emptyMessage[lang]}
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                            {row.details.map((detail, detailIdx) => (
                              <div
                                key={detailIdx}
                                className="rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-5 sm:p-6"
                              >
                                <p className="text-xs text-zinc-500">
                                  {detail.meta[lang]}
                                </p>
                                <h4 className="mt-2 text-base sm:text-lg font-medium text-[#0B0B0C]">
                                  {detail.title[lang]}
                                </h4>
                                <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
                                  {detail.summary[lang]}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
