import { Play, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { siteContent } from '../content';
import type { Language } from '../types';

interface WelcomeVideoBubbleProps {
  lang: Language;
  visible: boolean;
  onDismiss: () => void;
  onOpenVideo: () => void;
}

export function WelcomeVideoBubble({
  lang,
  visible,
  onDismiss,
  onOpenVideo,
}: WelcomeVideoBubbleProps) {
  const prefersReducedMotion = useReducedMotion();
  const bubble = siteContent.about.welcomeBubble;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-30 flex items-center gap-2 rounded-full bg-[#111214]/95 text-white border border-white/15 shadow-lg backdrop-blur-md p-1.5 pr-2 max-w-[calc(100vw-8.5rem)] sm:max-w-xs"
          role="region"
          aria-label={bubble.title[lang]}
        >
          <button
            type="button"
            onClick={onOpenVideo}
            className="flex items-center gap-2.5 text-left rounded-full pr-1 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] min-w-0"
          >
            <span
              aria-hidden="true"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#D4F53C] text-[#0B0B0C] inline-flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105"
            >
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            </span>
            <span className="flex flex-col min-w-0">
              <span className="text-xs font-medium text-white truncate">
                {bubble.title[lang]}
              </span>
              <span className="text-[11px] text-zinc-400 truncate">
                {bubble.badgeLabel[lang]} · {bubble.duration[lang]}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onDismiss}
            aria-label={bubble.dismissLabel[lang]}
            className="w-7 h-7 rounded-full inline-flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
