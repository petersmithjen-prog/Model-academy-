import { siteContent } from '../content';
import type { Language } from '../types';

interface FloatingPortalControlsProps {
  lang: Language;
  onOpenPortal: (source: 'login' | 'portal') => void;
}

export function FloatingPortalControls({
  lang,
  onOpenPortal,
}: FloatingPortalControlsProps) {
  return (
    <>
      {/* Thin Vertical Tab on the Right Edge Labelled "Portal" */}
      <button
        type="button"
        onClick={() => onOpenPortal('portal')}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-30 bg-[#141518] text-white border border-r-0 border-white/20 hover:border-[#D4F53C] hover:text-[#D4F53C] rounded-l-xl px-1.5 py-3.5 text-xs font-medium tracking-wider shadow-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
        style={{ writingMode: 'vertical-rl' }}
      >
        {siteContent.actions.portalTab[lang]}
      </button>

      {/* Fixed Lime "Login" Button in the Bottom-Right Corner */}
      <button
        type="button"
        onClick={() => onOpenPortal('login')}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-medium bg-[#D4F53C] text-[#0B0B0C] rounded-full shadow-lg hover:bg-[#e1fa67] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {siteContent.actions.login[lang]}
      </button>
    </>
  );
}
