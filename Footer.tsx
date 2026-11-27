import { siteContent } from '../content';
import type { Language } from '../types';

interface FooterProps {
  lang: Language;
  onOpenPortal: (source: 'login' | 'signup') => void;
}

export function Footer({ lang, onOpenPortal }: FooterProps) {
  return (
    <footer className="bg-[#0B0B0C] text-white border-t border-white/10 pt-16 sm:pt-20 overflow-hidden">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-12 sm:pb-16">
          <div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white p-0.5 overflow-hidden shrink-0">
                {siteContent.school.logoSrc ? (
                  <img
                    src={siteContent.school.logoSrc}
                    alt={siteContent.school.logoAlt[lang]}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <span className="text-[#0B0B0C] text-xs font-semibold tracking-tight">
                    {siteContent.school.chipLetters}
                  </span>
                )}
              </span>
              <span className="text-base font-medium text-white">
                {siteContent.school.fullName[lang]}
              </span>
            </div>
            <p className="mt-3 text-xs sm:text-sm text-zinc-400">
              {siteContent.footer.tagline[lang]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {siteContent.navigation.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className="text-sm text-zinc-400 hover:text-white transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4F53C] rounded-sm"
              >
                {item.label[lang]}
              </a>
            ))}
            <button
              type="button"
              onClick={() => onOpenPortal('login')}
              className="text-sm text-[#D4F53C] hover:underline whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4F53C] rounded-sm"
            >
              {siteContent.actions.portalTab[lang]}
            </button>
          </div>
        </div>

        <div className="pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-500 border-t border-white/10 pt-6">
          <p>{siteContent.footer.copyright[lang]}</p>
          <p>{siteContent.school.estdLabel[lang]}</p>
        </div>
      </div>

      {/* Giant Faded Wordmark Across the Bottom */}
      <div
        aria-hidden="true"
        className="w-full select-none pointer-events-none pt-2 pb-4 sm:pb-6 px-2 overflow-hidden"
      >
        <p className="font-en text-center font-light tracking-[-0.04em] leading-[0.82] text-white/[0.06] whitespace-nowrap text-[clamp(3.2rem,12.2vw,12rem)]">
          {siteContent.footer.wordmark}
        </p>
      </div>
    </footer>
  );
}
