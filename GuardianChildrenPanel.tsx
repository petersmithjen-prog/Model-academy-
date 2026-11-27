import { useState } from 'react';
import { ArrowRight, CheckCircle2, Loader2, Send } from 'lucide-react';
import { siteContent } from '../../content';
import { buildStudentRegistryKey, mapAuthError } from '../../services/authService';
import {
  canResendAfterRejection,
  countRequestsInLast24Hours,
  DAILY_LINK_REQUEST_LIMIT,
  DailyLimitReachedError,
  getLatestRequestForStudentKey,
  OpenRequestExistsError,
  RejectedCooldownError,
  sendGuardianLinkRequest,
} from '../../services/linkRequestService';
import type {
  GuardianChild,
  GuardianUserProfile,
  Language,
  LinkRequestRecord,
} from '../../types';

interface GuardianChildrenPanelProps {
  uid: string;
  lang: Language;
  profile: GuardianUserProfile;
  requests: LinkRequestRecord[];
  onSelectChild?: (child: GuardianChild, studentKey: string) => void;
}

export function GuardianChildrenPanel({
  uid,
  lang,
  profile,
  requests,
  onSelectChild,
}: GuardianChildrenPanelProps) {
  const copy = siteContent.auth.linkFlow;
  const welcomeCopy = siteContent.auth.welcome;
  const dashCopy = siteContent.auth.dashboard;

  const [sendingKey, setSendingKey] = useState<string | null>(null);
  const [sentNotice, setSentNotice] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const dailyUsed = countRequestsInLast24Hours(requests);

  const handleSendRequest = async (studentKey: string) => {
    setErrorMessage(null);
    setSentNotice(false);
    setSendingKey(studentKey);

    try {
      await sendGuardianLinkRequest({
        guardianUid: uid,
        guardianName: profile.name,
        guardianPhone: profile.phone,
        studentKey,
        existingRequests: requests,
      });
      setSentNotice(true);
    } catch (error) {
      if (error instanceof DailyLimitReachedError) {
        setErrorMessage(copy.dailyLimitReached[lang]);
      } else if (error instanceof OpenRequestExistsError) {
        setErrorMessage(copy.alreadyOpenRequest[lang]);
      } else if (error instanceof RejectedCooldownError) {
        setErrorMessage(copy.rejectedCooldownNote[lang]);
      } else {
        setErrorMessage(mapAuthError(error, lang));
      }
    } finally {
      setSendingKey(null);
    }
  };

  return (
    <section
      aria-labelledby="guardian-my-children-heading"
      className="mt-8 pt-6 border-t border-white/10 space-y-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="guardian-my-children-heading"
            className="text-lg sm:text-xl font-normal tracking-tight text-white"
          >
            {copy.myChildrenTitle[lang]}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-zinc-400">
            {copy.myChildrenSubtitle[lang]}
          </p>
        </div>

        <span className="text-xs text-zinc-400 tabular-nums">
          {copy.dailyQuotaLabel[lang]}: {Math.min(dailyUsed, DAILY_LINK_REQUEST_LIMIT)}/
          {DAILY_LINK_REQUEST_LIMIT}
        </span>
      </div>

      {sentNotice && (
        <div
          role="status"
          className="rounded-xl border border-[#D4F53C]/40 bg-[#D4F53C]/10 px-4 py-3 text-xs sm:text-sm text-[#D4F53C] flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{copy.requestSentMessage[lang]}</span>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
        >
          {errorMessage}
        </div>
      )}

      <div className="space-y-3">
        {profile.children.map((child, idx) => {
          const studentKey = buildStudentRegistryKey(
            child.class,
            child.roll,
            child.studentId
          );
          const latestReq = getLatestRequestForStudentKey(requests, studentKey);
          const isSending = sendingKey === studentKey;
          const isApproved = latestReq?.status === 'approved';

          let badgeLabel = copy.statusNotSent[lang];
          let badgeClass =
            'border-white/20 bg-white/[0.04] text-zinc-300';
          let showSendButton = !latestReq;
          let isResend = false;
          let showRejectedCooldown = false;

          if (latestReq) {
            if (latestReq.status === 'pending') {
              badgeLabel = copy.statusPending[lang];
              badgeClass =
                'border-amber-400/40 bg-amber-400/10 text-amber-200';
            } else if (latestReq.status === 'approved') {
              badgeLabel = copy.statusApproved[lang];
              badgeClass =
                'border-[#D4F53C]/50 bg-[#D4F53C]/15 text-[#D4F53C]';
            } else if (latestReq.status === 'rejected') {
              badgeLabel = copy.statusRejected[lang];
              badgeClass =
                'border-rose-500/40 bg-rose-500/10 text-rose-200';
              if (canResendAfterRejection(latestReq)) {
                showSendButton = true;
                isResend = true;
              } else {
                showRejectedCooldown = true;
              }
            } else if (latestReq.status === 'revoked') {
              badgeLabel = copy.statusRevoked[lang];
              badgeClass =
                'border-zinc-500/40 bg-zinc-500/10 text-zinc-300';
            }
          }

          return (
            <div
              key={`${studentKey}-${idx}`}
              className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                isApproved
                  ? 'border-[#D4F53C]/35 bg-[#D4F53C]/[0.04]'
                  : 'border-white/15 bg-white/[0.03]'
              }`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  {isApproved && onSelectChild ? (
                    <button
                      type="button"
                      onClick={() => onSelectChild(child, studentKey)}
                      className="text-left text-base sm:text-lg font-medium text-white hover:text-[#D4F53C] transition-colors underline decoration-[#D4F53C]/50 underline-offset-4 cursor-pointer truncate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] rounded"
                    >
                      {child.name}
                    </button>
                  ) : (
                    <p className="text-base font-medium text-white truncate">
                      {child.name}
                    </p>
                  )}

                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-[11px] font-medium ${badgeClass}`}
                  >
                    {badgeLabel}
                  </span>
                </div>

                <p className="mt-1 text-xs sm:text-sm text-zinc-400">
                  {child.class} · {child.section} · {welcomeCopy.rollLabel[lang]}{' '}
                  <span className="tabular-nums">{child.roll}</span> ·{' '}
                  <span className="tabular-nums">{child.studentId}</span>
                </p>

                {showRejectedCooldown && (
                  <p className="mt-2 text-xs text-zinc-400">
                    {copy.rejectedCooldownNote[lang]}
                  </p>
                )}
              </div>

              {isApproved && onSelectChild ? (
                <button
                  type="button"
                  onClick={() => onSelectChild(child, studentKey)}
                  className="shrink-0 px-4 py-2 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-xs font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>{dashCopy.viewChildDashboard[lang]}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : (
                showSendButton && (
                  <button
                    type="button"
                    onClick={() => handleSendRequest(studentKey)}
                    disabled={sendingKey !== null}
                    className="shrink-0 px-4 py-2 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-xs font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {isSending ? (
                      <Loader2
                        className="w-3.5 h-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {isSending
                        ? copy.sendingRequest[lang]
                        : isResend
                          ? copy.resendRequestButton[lang]
                          : copy.sendRequestButton[lang]}
                    </span>
                  </button>
                )
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
