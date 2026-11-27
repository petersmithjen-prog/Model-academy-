import { useEffect, useRef } from 'react';
import { Play, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { siteContent } from '../content';
import type { Language } from '../types';

export type ActiveModalType = 'portal' | 'welcome-video' | null;

interface PortalModalProps {
  lang: Language;
  activeModal: ActiveModalType;
  onClose: () => void;
}

export function PortalModal({ lang, activeModal, onClose }: PortalModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!activeModal) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal, onClose]);

  const portal = siteContent.portalModal;
  const video = siteContent.about.welcomeBubble;

  return (
    <AnimatePresence>
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-heading"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          {/* Modal Panel */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-3xl bg-[#121316] text-white border border-white/15 p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#D4F53C] tracking-wide">
                  {activeModal === 'portal'
                    ? portal.title[lang]
                    : video.badgeLabel[lang]}
                </p>
                <h2
                  id="modal-heading"
                  className="mt-2 text-2xl sm:text-3xl font-light tracking-tight text-white"
                >
                  {activeModal === 'portal'
                    ? portal.heading[lang]
                    : video.modalTitle[lang]}
                </h2>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={portal.close[lang]}
                className="w-9 h-9 rounded-full border border-white/15 inline-flex items-center justify-center text-zinc-300 hover:text-white hover:border-white/40 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeModal === 'portal' ? (
              <div className="mt-5 space-y-4">
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                  {portal.message[lang]}
                </p>
                <p className="text-xs text-zinc-400 border-t border-white/10 pt-4">
                  {portal.note[lang]}
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {video.videoSrc ? (
                  <div className="aspect-video w-full rounded-2xl overflow-hidden border border-white/10 bg-black">
                    <video
                      src={video.videoSrc}
                      controls
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className="aspect-video w-full rounded-2xl border border-white/10 flex flex-col items-center justify-center p-6 text-center"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 45%, rgba(212,245,60,0.14) 0%, #0B0B0C 75%)',
                    }}
                  >
                    <span className="w-12 h-12 rounded-full bg-[#D4F53C] text-[#0B0B0C] inline-flex items-center justify-center mb-3">
                      <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-medium text-white">
                      {video.title[lang]}
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      {video.duration[lang]}
                    </p>
                  </div>
                )}
                <p className="text-sm text-zinc-300 leading-relaxed">
                  {video.modalDescription[lang]}
                </p>
              </div>
            )}

            <div className="mt-7 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 text-xs sm:text-sm font-medium bg-[#D4F53C] text-[#0B0B0C] rounded-full hover:bg-[#e1fa67] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {portal.close[lang]}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
