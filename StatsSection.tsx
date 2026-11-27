import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { siteContent } from '../content';
import type { Language, StatItem } from '../types';

interface StatsSectionProps {
  lang: Language;
}

function AnimatedStatNumber({
  item,
  lang,
  inView,
  reducedMotion,
}: {
  item: StatItem;
  lang: Language;
  inView: boolean;
  reducedMotion: boolean;
}) {
  const target = item.numericValue ?? 0;
  const [count, setCount] = useState(reducedMotion ? target : 0);

  useEffect(() => {
    if (item.numericValue === null) return;
    if (reducedMotion) {
      setCount(target);
      return;
    }
    if (!inView) return;

    let frameId = 0;
    const duration = 1100;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [inView, item.numericValue, reducedMotion, target]);

  if (item.displayText) {
    return (
      <span className="tabular-nums font-light tracking-[-0.03em] text-[clamp(2.5rem,4.5vw,4rem)] leading-none text-white">
        {item.displayText[lang]}
      </span>
    );
  }

  return (
    <span className="tabular-nums font-light tracking-[-0.03em] text-[clamp(2.75rem,5vw,4.5rem)] leading-none text-white">
      {count.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US')}
      {item.suffix && <span className="text-[#D4F53C]">{item.suffix}</span>}
    </span>
  );
}

export function StatsSection({ lang }: StatsSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.25 });
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="stats"
      ref={sectionRef}
      className="bg-[#0B0B0C] text-white py-24 sm:py-32 border-t border-white/10"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 sm:mb-20">
          <div>
            <p className="text-xs sm:text-sm font-medium text-zinc-400 tracking-wide">
              {siteContent.stats.sectionLabel[lang]}
            </p>
            <h2
              className={`mt-3 font-light tracking-[-0.035em] text-zinc-200 max-w-2xl text-balance ${
                lang === 'en'
                  ? 'lowercase text-[clamp(2rem,4vw,3.5rem)] leading-[1.04]'
                  : 'text-[clamp(1.85rem,3.75vw,3rem)] leading-[1.15]'
              }`}
            >
              {siteContent.stats.headline[lang]}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-white/10">
          {siteContent.stats.items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.45,
                delay: prefersReducedMotion ? 0 : idx * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="py-8 sm:py-10 sm:pr-8 border-b border-white/10 lg:border-b-0 lg:border-r lg:last:border-r-0 lg:px-8 lg:first:pl-0 flex flex-col justify-between gap-6"
            >
              <AnimatedStatNumber
                item={item}
                lang={lang}
                inView={inView}
                reducedMotion={prefersReducedMotion}
              />
              <div>
                <p className="text-base font-medium text-zinc-200">
                  {item.label[lang]}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {item.note[lang]}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
