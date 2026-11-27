import { useEffect, useState } from 'react';
import { Clock, ExternalLink, Mail, MapPin, Navigation, Phone } from 'lucide-react';
import { siteContent } from '../content';
import type { Language } from '../types';

interface ContactSectionProps {
  lang: Language;
}

export function ContactSection({ lang }: ContactSectionProps) {
  const contact = siteContent.contact;
  const map = contact.map;

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setMapError(false);
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const showFallback = !isOnline || mapError || !map.embedSrc;

  return (
    <section
      id="contact"
      className="bg-[#0B0B0C] text-white py-24 sm:py-32 border-t border-white/10"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <div className="mb-12 sm:mb-16">
          <p className="text-xs sm:text-sm font-medium text-zinc-400 tracking-wide">
            {contact.sectionLabel[lang]}
          </p>
          <h2
            className={`mt-3 font-light tracking-[-0.035em] text-zinc-200 max-w-2xl text-balance ${
              lang === 'en'
                ? 'lowercase text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.04]'
                : 'text-[clamp(1.85rem,3.8vw,3rem)] leading-[1.15]'
            }`}
          >
            {contact.headline[lang]}
          </h2>
        </div>

        {/* Contact Details Grid */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 border-t border-white/10 pt-8 pb-10 sm:pb-12">
          <div className="flex items-start gap-3.5">
            <MapPin className="w-5 h-5 text-[#D4F53C] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <dt className="text-xs text-zinc-400">{contact.addressLabel[lang]}</dt>
              <dd className="mt-1 text-sm sm:text-base text-white leading-relaxed">
                {contact.addressValue[lang]}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Phone className="w-5 h-5 text-[#D4F53C] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <dt className="text-xs text-zinc-400">{contact.phoneLabel[lang]}</dt>
              <dd className="mt-1 text-sm sm:text-base text-white tabular-nums">
                {contact.phoneValue[lang]}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Mail className="w-5 h-5 text-[#D4F53C] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <dt className="text-xs text-zinc-400">{contact.emailLabel[lang]}</dt>
              <dd className="mt-1 text-sm sm:text-base text-white break-all">
                {contact.emailValue[lang]}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Clock className="w-5 h-5 text-[#D4F53C] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <dt className="text-xs text-zinc-400">{contact.officeHoursLabel[lang]}</dt>
              <dd className="mt-1 text-sm sm:text-base text-zinc-300">
                {contact.officeHoursValue[lang]}
              </dd>
            </div>
          </div>
        </dl>

        {/* Map + Info Card Stack */}
        <div className="flex flex-col gap-5">
          {/* Full-Width Embedded Google Map */}
          <div className="group relative w-full h-[320px] md:h-[420px] rounded-[24px] border border-white/15 overflow-hidden bg-[#121316]">
            {showFallback ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-8 text-center">
                <span className="w-12 h-12 rounded-full bg-[#D4F53C]/15 border border-[#D4F53C]/40 text-[#D4F53C] inline-flex items-center justify-center mb-4">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </span>
                <p className="text-lg font-medium text-white">
                  {map.fallbackTitle[lang]}
                </p>
                <p className="mt-1.5 text-sm text-zinc-400 max-w-md">
                  {map.cardAddress[lang]}
                </p>
                <p className="mt-1 text-xs text-zinc-500 max-w-md">
                  {map.fallbackMessage[lang]}
                </p>
                <a
                  href={map.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-medium text-white border border-white/25 rounded-full hover:border-[#D4F53C] hover:text-[#D4F53C] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
                >
                  <span>{map.openInMapsLabel[lang]}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            ) : (
              <>
                {!mapLoaded && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center bg-[#121316] text-xs text-zinc-400"
                  >
                    {map.loadingLabel[lang]}
                  </div>
                )}
                <iframe
                  src={map.embedSrc}
                  title={map.iframeTitle[lang]}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  onLoad={() => setMapLoaded(true)}
                  onError={() => setMapError(true)}
                  className={`w-full h-full border-0 [filter:grayscale(1)_invert(0.9)_contrast(0.9)] group-hover:[filter:none] focus:[filter:none] transition-[filter,opacity] duration-300 ${
                    mapLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </>
            )}
          </div>

          {/* Location Info Card Below the Map */}
          <div className="rounded-[24px] border border-white/15 bg-[#121316] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <span
                aria-hidden="true"
                className="w-10 h-10 rounded-full bg-[#D4F53C]/15 border border-[#D4F53C]/40 text-[#D4F53C] inline-flex items-center justify-center shrink-0 mt-0.5"
              >
                <MapPin className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-lg sm:text-xl font-medium text-white">
                  {map.cardTitle[lang]}
                </h3>
                <p className="mt-1 text-sm sm:text-base text-zinc-300">
                  {map.cardAddress[lang]}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={map.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs sm:text-sm font-medium bg-[#D4F53C] text-[#0B0B0C] rounded-full hover:bg-[#e1fa67] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{map.getDirectionsLabel[lang]}</span>
              </a>

              <a
                href={map.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs sm:text-sm font-medium text-white border border-white/25 rounded-full hover:border-white hover:bg-white/5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
              >
                <span>{map.openInMapsLabel[lang]}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
