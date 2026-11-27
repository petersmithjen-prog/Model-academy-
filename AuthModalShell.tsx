import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { siteContent } from '../../content';
import type { Language } from '../../types';

interface AuthModalShellProps {
  open: boolean;
  lang: Language;
  onToggleLanguage: (lang: Language) => void;
  onClose: () => void;
  titleId?: string;
  children: ReactNode;
}

export function AuthModalShell({
  open,
  lang,
  onToggleLanguage,
  onClose,
  titleId = 'auth-modal-title',
  children,
}: AuthModalShellProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-stretch sm:items-center justify-center sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Full screen on mobile, centered modal on desktop */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 12 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.2,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 w-full min-h-[100dvh] sm:min-h-0 sm:max-h-[90dvh] sm:max-w-lg bg-[#121316] text-white sm:rounded-3xl sm:border sm:border-white/15 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Top Utility Bar: Brand chip + EN/BN toggle + Close */}
            <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-7 sm:pt-6 sm:pb-4 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white p-0.5 overflow-hidden shrink-0">
                  {siteContent.school.logoSrc ? (
                    <img
                      src={siteContent.school.logoSrc}
                      alt={siteContent.school.logoAlt[lang]}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="text-[#0B0B0C] text-xs font-semibold">
                      {siteContent.school.chipLetters}
                    </span>
                  )}
                </span>
                <span className="text-sm font-medium text-zinc-200 truncate">
                  {siteContent.school.shortName[lang]}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div
                  role="group"
                  aria-label={siteContent.actions.languageLabel[lang]}
                  className="inline-flex items-center rounded-full bg-white/10 p-0.5 border border-white/15"
                >
                  <button
                    type="button"
                    onClick={() => onToggleLanguage('en')}
                    aria-pressed={lang === 'en'}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] ${
                      lang === 'en'
                        ? 'bg-[#D4F53C] text-[#0B0B0C]'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleLanguage('bn')}
                    aria-pressed={lang === 'bn'}
                    className={`font-bn px-2.5 py-1 text-[11px] font-medium rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] ${
                      lang === 'bn'
                        ? 'bg-[#D4F53C] text-[#0B0B0C]'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    বাংলা
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label={siteContent.portalModal.close[lang]}
                  className="w-9 h-9 rounded-full border border-white/15 inline-flex items-center justify-center text-zinc-300 hover:text-white hover:border-white/40 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7 sm:py-6">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
