import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { siteContent } from '../content';
import type { Language } from '../types';

interface HeaderProps {
  lang: Language;
  isAuthenticated?: boolean;
  onToggleLanguage: (lang: Language) => void;
  onOpenPortal: (source: 'login' | 'signup') => void;
}

export function Header({
  lang,
  isAuthenticated = false,
  onToggleLanguage,
  onOpenPortal,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#0B0B0C]/90 backdrop-blur-md border-b border-white/10'
          : 'bg-gradient-to-b from-[#0B0B0C]/80 to-transparent'
      }`}
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Brand Zone: School logo on white rounded chip + school name */}
        <a
          href="#hero"
          className="flex items-center gap-3 shrink-0 group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4F53C] rounded-lg"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white p-0.5 overflow-hidden shrink-0 transition-transform duration-200 group-hover:scale-105">
            {siteContent.school.logoSrc ? (
              <img
                src={siteContent.school.logoSrc}
                alt={siteContent.school.logoAlt[lang]}
                decoding="async"
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="text-[#0B0B0C] text-xs font-semibold tracking-tight">
                {siteContent.school.chipLetters}
              </span>
            )}
          </span>
          <span className="text-white text-base sm:text-lg font-medium tracking-tight whitespace-nowrap shrink-0">
            {siteContent.school.shortName[lang]}
          </span>
        </a>

        {/* Navigation Links (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {siteContent.navigation.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className="text-sm text-zinc-300 hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 relative after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 after:bg-[#D4F53C] hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4F53C] rounded-sm"
            >
              {item.label[lang]}
            </a>
          ))}
        </nav>

        {/* Actions: Language Toggle + Login & Sign up */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Language Switcher */}
          <div
            role="group"
            aria-label={siteContent.actions.languageLabel[lang]}
            className="inline-flex items-center rounded-full bg-white/10 p-0.5 border border-white/15 shrink-0"
          >
            <button
              type="button"
              onClick={() => onToggleLanguage('en')}
              aria-pressed={lang === 'en'}
              className={`px-2.5 py-1 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] ${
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
              className={`font-bn px-2.5 py-1 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] ${
                lang === 'bn'
                  ? 'bg-[#D4F53C] text-[#0B0B0C]'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              বাংলা
            </button>
          </div>

          {/* Desktop Auth Buttons */}
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => onOpenPortal('login')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium bg-[#D4F53C] text-[#0B0B0C] rounded-full hover:bg-[#e1fa67] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {siteContent.auth.welcome.portalButtonLabel[lang]}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenPortal('signup')}
                className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium text-white border border-white/25 rounded-full hover:border-white/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
              >
                {siteContent.actions.signup[lang]}
              </button>
              <button
                type="button"
                onClick={() => onOpenPortal('login')}
                className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium bg-[#D4F53C] text-[#0B0B0C] rounded-full hover:bg-[#e1fa67] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {siteContent.actions.login[lang]}
              </button>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={
              mobileMenuOpen
                ? siteContent.actions.menuClose[lang]
                : siteContent.actions.menuOpen[lang]
            }
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/20 text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
            className="lg:hidden bg-[#0B0B0C]/98 backdrop-blur-lg border-b border-white/10 px-4 pb-6 pt-3"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {siteContent.navigation.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 px-3 text-base text-zinc-200 hover:text-white hover:bg-white/5 rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
                >
                  {item.label[lang]}
                </a>
              ))}
            </nav>
            <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-3">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenPortal('login');
                  }}
                  className="flex-1 py-2.5 px-4 text-sm font-medium bg-[#D4F53C] text-[#0B0B0C] rounded-full hover:bg-[#e1fa67] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {siteContent.auth.welcome.portalButtonLabel[lang]}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenPortal('login');
                    }}
                    className="flex-1 py-2.5 px-4 text-sm font-medium bg-[#D4F53C] text-[#0B0B0C] rounded-full hover:bg-[#e1fa67] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {siteContent.actions.login[lang]}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenPortal('signup');
                    }}
                    className="flex-1 py-2.5 px-4 text-sm font-medium text-white border border-white/25 rounded-full hover:border-white/60 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
                  >
                    {siteContent.actions.signup[lang]}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
