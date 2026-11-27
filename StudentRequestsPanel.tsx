import { useState } from 'react';
import { BellOff, Check, Loader2, X } from 'lucide-react';
import { siteContent } from '../../content';
import { mapAuthError } from '../../services/authService';
import {
  formatRequestDate,
  respondToLinkRequest,
} from '../../services/linkRequestService';
import type { Language, LinkRequestRecord } from '../../types';

interface StudentRequestsPanelProps {
  lang: Language;
  requests: LinkRequestRecord[];
}

export function StudentRequestsPanel({
  lang,
  requests,
}: StudentRequestsPanelProps) {
  const copy = siteContent.auth.linkFlow;
  const pendingRequests = requests.filter((req) => req.status === 'pending');

  const [processingId, setProcessingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleDecision = async (
    req: LinkRequestRecord,
    decision: 'approved' | 'rejected'
  ) => {
    setErrorMessage(null);
    setProcessingId(req.id);
    try {
      await respondToLinkRequest(req, decision);
    } catch (error) {
      setErrorMessage(mapAuthError(error, lang));
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl sm:text-2xl font-light tracking-tight text-white">
          {copy.requestsTitle[lang]}
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-zinc-400">
          {copy.requestsSubtitle[lang]}
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
        >
          {errorMessage}
        </div>
      )}

      {pendingRequests.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center">
          <BellOff
            className="w-6 h-6 text-zinc-500 mx-auto"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm text-zinc-400">
            {copy.noRequestsMessage[lang]}
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {pendingRequests.map((req) => {
            const isUpdating = processingId === req.id;
            const requestDate = formatRequestDate(req.createdAt, lang);
            const promptText = copy.requestConsentTemplate[lang].replace(
              '{name}',
              req.guardianName
            );

            return (
              <div
                key={req.id}
                className="rounded-2xl border border-white/15 bg-white/[0.03] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base sm:text-lg font-medium text-white">
                      {req.guardianName}
                    </h3>
                    <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
                      {copy.phoneLabel[lang]}: {req.guardianPhone}
                    </p>
                  </div>

                  {requestDate && (
                    <span className="text-xs text-zinc-400">
                      {copy.dateLabel[lang]}: {requestDate}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  {promptText}
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={processingId !== null}
                    onClick={() => handleDecision(req, 'approved')}
                    className="px-5 py-2.5 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-xs font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {isUpdating ? (
                      <Loader2
                        className="w-3.5 h-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {isUpdating
                        ? copy.processingButton[lang]
                        : copy.acceptButton[lang]}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={processingId !== null}
                    onClick={() => handleDecision(req, 'rejected')}
                    className="px-5 py-2.5 rounded-full border border-white/25 text-white text-xs font-medium hover:border-rose-400 hover:text-rose-200 transition-colors inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copy.rejectButton[lang]}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
