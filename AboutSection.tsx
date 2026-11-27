import { motion, useReducedMotion } from 'motion/react';
import { siteContent } from '../content';
import type { Language } from '../types';

interface AboutSectionProps {
  lang: Language;
}

export function AboutSection({ lang }: AboutSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="about"
      className="relative bg-white text-[#0B0B0C] overflow-hidden py-24 sm:py-32 lg:py-40"
    >
      {/* Soft yellow-lime gradient glow behind white section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full opacity-30 blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(212,245,60,0.65) 0%, rgba(212,245,60,0.18) 45%, rgba(255,255,255,0) 75%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
        >
          <div className="lg:col-span-3">
            <p className="text-xs sm:text-sm font-medium text-zinc-500 tracking-wide">
              {siteContent.about.sectionLabel[lang]}
            </p>
            <p className="mt-2 text-xs text-zinc-500">
              {siteContent.school.location[lang]} · {siteContent.school.estdLabel[lang]}
            </p>
          </div>

          <div className="lg:col-span-9">
            <h2
              className={`font-light tracking-[-0.035em] text-[#0B0B0C] text-balance ${
                lang === 'en'
                  ? 'lowercase text-[clamp(2.25rem,5vw,4.5rem)] leading-[1.02]'
                  : 'text-[clamp(2rem,4.5vw,3.75rem)] leading-[1.15]'
              }`}
            >
              {siteContent.about.headline[lang]}
            </h2>

            <div className="mt-8 sm:mt-10 max-w-2xl space-y-5 text-base sm:text-lg text-zinc-700 leading-relaxed">
              <p>{siteContent.about.paragraph[lang]}</p>
              <p className="text-sm sm:text-base text-zinc-500">
                {siteContent.about.secondaryParagraph[lang]}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
