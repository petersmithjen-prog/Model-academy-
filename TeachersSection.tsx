import { User } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { siteContent } from '../content';
import type { Language } from '../types';
import { ResilientImage } from './ResilientImage';

interface TeachersSectionProps {
  lang: Language;
}

export function TeachersSection({ lang }: TeachersSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const teachers = siteContent.teachers.items;

  return (
    <section
      id="teachers"
      className="relative bg-white text-[#0B0B0C] overflow-hidden py-24 sm:py-32"
    >
      {/* Soft yellow-lime gradient glow behind white section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/3 w-[780px] h-[480px] rounded-full opacity-25 blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(212,245,60,0.65) 0%, rgba(212,245,60,0.12) 55%, rgba(255,255,255,0) 75%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <p className="text-xs sm:text-sm font-medium text-zinc-500 tracking-wide">
              {siteContent.teachers.sectionLabel[lang]}
            </p>
            <h2
              className={`mt-3 font-light tracking-[-0.035em] text-[#0B0B0C] max-w-2xl text-balance ${
                lang === 'en'
                  ? 'lowercase text-[clamp(2rem,4.5vw,3.75rem)] leading-[1.04]'
                  : 'text-[clamp(1.85rem,4vw,3.25rem)] leading-[1.15]'
              }`}
            >
              {siteContent.teachers.headline[lang]}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 max-w-sm">
            {siteContent.teachers.subtitle[lang]}
          </p>
        </div>

        {teachers.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 p-10 text-center text-zinc-500">
            No teacher profiles added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {teachers.map((teacher, idx) => (
              <motion.article
                key={teacher.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.45,
                  delay: prefersReducedMotion ? 0 : idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`rounded-2xl border p-4 sm:p-5 flex items-center gap-4 sm:gap-6 transition-colors ${
                  teacher.isHeadTeacher
                    ? 'border-[#0B0B0C]/20 bg-zinc-50/90'
                    : 'border-zinc-200 bg-white/90'
                }`}
              >
                {/* Black-and-white portrait on the left */}
                <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-xl overflow-hidden shrink-0 bg-zinc-200 grayscale">
                  <ResilientImage
                    src={teacher.portraitSrc}
                    alt={teacher.portraitAlt[lang]}
                    className="w-full h-full"
                    imgClassName="w-full h-full object-cover grayscale"
                    fallback={
                      <div className="w-full h-full bg-gradient-to-br from-zinc-200 via-zinc-300 to-zinc-400 flex flex-col items-center justify-center text-zinc-600 p-2">
                        <User className="w-7 h-7 stroke-[1.5]" aria-hidden="true" />
                        <span className="mt-1.5 text-[10px] font-medium tracking-wide text-zinc-600">
                          B&amp;W Photo
                        </span>
                      </div>
                    }
                  />
                </div>

                {/* Name and role on the right */}
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-zinc-500">
                    {teacher.department[lang]}
                  </p>
                  <h3 className="mt-1.5 text-lg sm:text-xl font-medium text-[#0B0B0C] leading-snug">
                    {teacher.name[lang]}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-700 font-medium">
                    {teacher.role[lang]}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
