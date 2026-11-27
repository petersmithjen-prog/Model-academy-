import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Link2,
  Loader2,
  LogOut,
  Megaphone,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { siteContent } from '../../content';
import { logoutUser, mapAuthError } from '../../services/authService';
import { formatRequestDate } from '../../services/linkRequestService';
import {
  adminOverrideLinkRequest,
  createNotice,
  deleteNotice,
  fetchAllTeachersForAdmin,
  getTodayIsoDate,
  setTeacherApproval,
  subscribeAllLinkRequestsForAdmin,
  subscribeNotices,
} from '../../services/schoolOpsService';
import type {
  AdminTeacherItem,
  AdminUserProfile,
  Language,
  LinkRequestRecord,
  SchoolNoticeRecord,
} from '../../types';

interface AdminPanelProps {
  uid: string;
  lang: Language;
  profile: AdminUserProfile;
  onToggleLanguage: (lang: Language) => void;
  onBackToSite: () => void;
  onLoggedOut: () => void;
}

type AdminTab = 'teachers' | 'links' | 'notices';

function formatStudentKeyPreview(studentKey: string): string {
  const parts = studentKey.split('__');
  if (parts.length !== 3) return studentKey;
  return `${parts[0].replace(/-/g, ' ')} · Roll ${parts[1]} · ID ${parts[2].toUpperCase()}`;
}

export function AdminPanel({
  uid,
  lang,
  onToggleLanguage,
  onBackToSite,
  onLoggedOut,
}: AdminPanelProps) {
  const copy = siteContent.auth.adminPanel;
  const welcomeCopy = siteContent.auth.welcome;
  const linkCopy = siteContent.auth.linkFlow;
  const errs = siteContent.auth.errors;

  const [activeTab, setActiveTab] = useState<AdminTab>('teachers');
  const [loggingOut, setLoggingOut] = useState(false);

  // Teachers state
  const [teachers, setTeachers] = useState<AdminTeacherItem[]>([]);
  const [teachersLoading, setTeachersLoading] = useState(true);
  const [teachersError, setTeachersError] = useState<string | null>(null);
  const [updatingTeacherUid, setUpdatingTeacherUid] = useState<string | null>(
    null
  );
  const [teachersSaved, setTeachersSaved] = useState(false);

  // Link requests state
  const [linkRequests, setLinkRequests] = useState<LinkRequestRecord[]>([]);
  const [linksLoading, setLinksLoading] = useState(true);
  const [linksError, setLinksError] = useState<string | null>(null);
  const [updatingLinkId, setUpdatingLinkId] = useState<string | null>(null);
  const [linksSaved, setLinksSaved] = useState(false);

  // Notices state
  const [notices, setNotices] = useState<SchoolNoticeRecord[]>([]);
  const [noticesLoading, setNoticesLoading] = useState(true);
  const [noticesError, setNoticesError] = useState<string | null>(null);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeText, setNoticeText] = useState('');
  const [noticeDate, setNoticeDate] = useState(getTodayIsoDate());
  const [postingNotice, setPostingNotice] = useState(false);
  const [deletingNoticeId, setDeletingNoticeId] = useState<string | null>(null);
  const [noticesSaved, setNoticesSaved] = useState(false);

  const loadTeachers = async () => {
    setTeachersLoading(true);
    setTeachersError(null);
    try {
      const list = await fetchAllTeachersForAdmin();
      setTeachers(list);
    } catch (error) {
      setTeachersError(mapAuthError(error, lang));
    } finally {
      setTeachersLoading(false);
    }
  };

  useEffect(() => {
    void loadTeachers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setLinksLoading(true);
    const unsub = subscribeAllLinkRequestsForAdmin(
      (items) => {
        setLinkRequests(items);
        setLinksLoading(false);
      },
      (error) => {
        setLinksError(mapAuthError(error, lang));
        setLinksLoading(false);
      }
    );
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setNoticesLoading(true);
    const unsub = subscribeNotices(
      (items) => {
        setNotices(items);
        setNoticesLoading(false);
      },
      (error) => {
        setNoticesError(mapAuthError(error, lang));
        setNoticesLoading(false);
      }
    );
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutUser();
      onLoggedOut();
    } finally {
      setLoggingOut(false);
    }
  };

  const handleTeacherDecision = async (teacherUid: string, approved: boolean) => {
    setTeachersError(null);
    setTeachersSaved(false);
    setUpdatingTeacherUid(teacherUid);
    try {
      await setTeacherApproval(teacherUid, approved);
      setTeachers((prev) =>
        prev.map((t) => (t.uid === teacherUid ? { ...t, approved } : t))
      );
      setTeachersSaved(true);
    } catch (error) {
      setTeachersError(mapAuthError(error, lang));
    } finally {
      setUpdatingTeacherUid(null);
    }
  };

  const handleOverrideLink = async (
    req: LinkRequestRecord,
    decision: 'approved' | 'rejected'
  ) => {
    setLinksError(null);
    setLinksSaved(false);
    setUpdatingLinkId(req.id);
    try {
      await adminOverrideLinkRequest(req, decision);
      setLinksSaved(true);
    } catch (error) {
      setLinksError(mapAuthError(error, lang));
    } finally {
      setUpdatingLinkId(null);
    }
  };

  const handlePostNotice = async (e: FormEvent) => {
    e.preventDefault();
    setNoticesError(null);
    setNoticesSaved(false);

    if (noticeTitle.trim().length < 2 || noticeText.trim().length < 2 || !noticeDate) {
      setNoticesError(errs.required[lang]);
      return;
    }

    setPostingNotice(true);
    try {
      await createNotice({
        title: noticeTitle,
        text: noticeText,
        date: noticeDate,
        authorUid: uid,
      });
      setNoticeTitle('');
      setNoticeText('');
      setNoticeDate(getTodayIsoDate());
      setNoticesSaved(true);
    } catch (error) {
      setNoticesError(mapAuthError(error, lang));
    } finally {
      setPostingNotice(false);
    }
  };

  const handleDeleteNotice = async (noticeId: string) => {
    setNoticesError(null);
    setNoticesSaved(false);
    setDeletingNoticeId(noticeId);
    try {
      await deleteNotice(noticeId);
      setNoticesSaved(true);
    } catch (error) {
      setNoticesError(mapAuthError(error, lang));
    } finally {
      setDeletingNoticeId(null);
    }
  };

  const pendingTeachers = teachers.filter((t) => !t.approved);
  const approvedTeachers = teachers.filter((t) => t.approved);

  const getStatusLabel = (status: LinkRequestRecord['status']) => {
    switch (status) {
      case 'approved':
        return linkCopy.statusApproved[lang];
      case 'rejected':
        return linkCopy.statusRejected[lang];
      case 'revoked':
        return linkCopy.statusRevoked[lang];
      default:
        return linkCopy.statusPending[lang];
    }
  };

  const getStatusClass = (status: LinkRequestRecord['status']) => {
    switch (status) {
      case 'approved':
        return 'bg-[#D4F53C]/15 text-[#D4F53C] border-[#D4F53C]/35';
      case 'rejected':
      case 'revoked':
        return 'bg-rose-500/10 text-rose-300 border-rose-500/35';
      default:
        return 'bg-amber-400/10 text-amber-200 border-amber-400/35';
    }
  };

  return (
    <div
      className={`min-h-[100dvh] bg-[#0B0B0C] text-white flex flex-col ${
        lang === 'bn' ? 'font-bn' : 'font-en'
      }`}
    >
      {/* Top Bar */}
      <header className="border-b border-white/10 bg-[#0B0B0C]/90 sticky top-0 z-20 backdrop-blur-md">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToSite}
            className="flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4F53C] rounded-lg"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white p-0.5 overflow-hidden shrink-0">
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
            <span className="text-white text-base sm:text-lg font-medium tracking-tight whitespace-nowrap">
              {siteContent.school.shortName[lang]}
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              role="group"
              aria-label={siteContent.actions.languageLabel[lang]}
              className="inline-flex items-center rounded-full bg-white/10 p-0.5 border border-white/15"
            >
              <button
                type="button"
                onClick={() => onToggleLanguage('en')}
                aria-pressed={lang === 'en'}
                className={`px-2.5 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer ${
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
                className={`font-bn px-2.5 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer ${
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
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#D4F53C] text-[#0B0B0C] rounded-full hover:bg-[#e1fa67] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              {loggingOut ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {loggingOut ? welcomeCopy.loggingOut[lang] : welcomeCopy.logout[lang]}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 py-8 sm:py-12">
        <div className="rounded-3xl border border-white/15 bg-[#121316] p-5 sm:p-8 space-y-6">
          {/* Title & Nav */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#D4F53C] tracking-wide">
                {siteContent.auth.roles.admin.title[lang]}
              </p>
              <h1 className="mt-1.5 text-2xl sm:text-4xl font-light tracking-[-0.03em] text-white">
                {copy.title[lang]}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-zinc-400">
                {copy.subtitle[lang]}
              </p>
            </div>

            <button
              type="button"
              onClick={onBackToSite}
              className="self-start px-4 py-2 rounded-full border border-white/20 text-xs font-medium text-zinc-200 hover:border-white hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{welcomeCopy.backToSite[lang]}</span>
            </button>
          </div>

          {/* Section Tabs */}
          <div
            role="tablist"
            className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-4"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'teachers'}
              onClick={() => setActiveTab('teachers')}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'teachers'
                  ? 'bg-[#D4F53C] text-[#0B0B0C]'
                  : 'bg-white/5 text-zinc-300 border border-white/10 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>{copy.teachersTab[lang]}</span>
              {pendingTeachers.length > 0 && (
                <span className="min-w-[18px] h-[18px] px-1.5 rounded-full bg-rose-500 text-white text-[10px] font-semibold inline-flex items-center justify-center tabular-nums">
                  {pendingTeachers.length}
                </span>
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'links'}
              onClick={() => setActiveTab('links')}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'links'
                  ? 'bg-[#D4F53C] text-[#0B0B0C]'
                  : 'bg-white/5 text-zinc-300 border border-white/10 hover:text-white'
              }`}
            >
              <Link2 className="w-4 h-4" aria-hidden="true" />
              <span>{copy.linkRequestsTab[lang]}</span>
              {linkRequests.filter((r) => r.status === 'pending').length > 0 && (
                <span className="min-w-[18px] h-[18px] px-1.5 rounded-full bg-amber-500 text-[#0B0B0C] text-[10px] font-semibold inline-flex items-center justify-center tabular-nums">
                  {linkRequests.filter((r) => r.status === 'pending').length}
                </span>
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'notices'}
              onClick={() => setActiveTab('notices')}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'notices'
                  ? 'bg-[#D4F53C] text-[#0B0B0C]'
                  : 'bg-white/5 text-zinc-300 border border-white/10 hover:text-white'
              }`}
            >
              <Megaphone className="w-4 h-4" aria-hidden="true" />
              <span>{copy.noticesTab[lang]}</span>
            </button>
          </div>

          {/* TAB 1: TEACHERS */}
          {activeTab === 'teachers' && (
            <div className="space-y-6">
              {teachersError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
                >
                  {teachersError}
                </div>
              )}

              {teachersSaved && (
                <div
                  role="status"
                  className="rounded-xl border border-[#D4F53C]/40 bg-[#D4F53C]/10 px-4 py-3 text-xs sm:text-sm text-[#D4F53C] flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{copy.savedMessage[lang]}</span>
                </div>
              )}

              {teachersLoading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-sm text-zinc-400">
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>{copy.loadingMessage[lang]}</span>
                </div>
              ) : (
                <>
                  <section className="space-y-3">
                    <h2 className="text-sm font-medium text-zinc-200">
                      {copy.pendingHeading[lang]} ({pendingTeachers.length})
                    </h2>
                    {pendingTeachers.length === 0 ? (
                      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-xs sm:text-sm text-zinc-400">
                        {copy.noPendingTeachers[lang]}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {pendingTeachers.map((teacher) => {
                          const busy = updatingTeacherUid === teacher.uid;
                          return (
                            <div
                              key={teacher.uid}
                              className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                            >
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="text-base font-medium text-white">
                                    {teacher.name}
                                  </h3>
                                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium border bg-amber-400/10 text-amber-200 border-amber-400/35">
                                    {copy.pendingBadge[lang]}
                                  </span>
                                </div>
                                <p className="text-xs text-zinc-300">
                                  {teacher.designation} · {teacher.subjects}
                                </p>
                                <p className="text-xs text-zinc-400">
                                  {welcomeCopy.classesLabel[lang]}:{' '}
                                  {teacher.classes.join(', ')}
                                  {teacher.employeeId
                                    ? ` · ID: ${teacher.employeeId}`
                                    : ''}
                                </p>
                                <p className="text-xs text-zinc-400 tabular-nums">
                                  {teacher.phone} · {teacher.email}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  disabled={updatingTeacherUid !== null}
                                  onClick={() =>
                                    handleTeacherDecision(teacher.uid, true)
                                  }
                                  className="px-4 py-2 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-xs font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
                                >
                                  {busy ? (
                                    <Loader2
                                      className="w-3.5 h-3.5 animate-spin"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  )}
                                  <span>{copy.approveButton[lang]}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={updatingTeacherUid !== null}
                                  onClick={() =>
                                    handleTeacherDecision(teacher.uid, false)
                                  }
                                  className="px-4 py-2 rounded-full border border-white/25 text-zinc-200 text-xs font-medium hover:border-rose-400 hover:text-rose-200 transition-colors inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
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
                  </section>

                  <section className="space-y-3 pt-4 border-t border-white/10">
                    <h2 className="text-sm font-medium text-zinc-200">
                      {copy.approvedHeading[lang]} ({approvedTeachers.length})
                    </h2>
                    {approvedTeachers.length === 0 ? (
                      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-xs sm:text-sm text-zinc-400">
                        {copy.noApprovedTeachers[lang]}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {approvedTeachers.map((teacher) => {
                          const busy = updatingTeacherUid === teacher.uid;
                          return (
                            <div
                              key={teacher.uid}
                              className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                            >
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="text-base font-medium text-white">
                                    {teacher.name}
                                  </h3>
                                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium border bg-[#D4F53C]/15 text-[#D4F53C] border-[#D4F53C]/35">
                                    {copy.approvedBadge[lang]}
                                  </span>
                                </div>
                                <p className="text-xs text-zinc-300">
                                  {teacher.designation} · {teacher.subjects}
                                </p>
                                <p className="text-xs text-zinc-400">
                                  {welcomeCopy.classesLabel[lang]}:{' '}
                                  {teacher.classes.join(', ')}
                                </p>
                              </div>

                              <button
                                type="button"
                                disabled={updatingTeacherUid !== null}
                                onClick={() =>
                                  handleTeacherDecision(teacher.uid, false)
                                }
                                className="self-start md:self-center px-4 py-2 rounded-full border border-rose-500/40 bg-rose-500/10 text-rose-200 text-xs font-medium hover:bg-rose-500/20 transition-colors inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer shrink-0"
                              >
                                {busy ? (
                                  <Loader2
                                    className="w-3.5 h-3.5 animate-spin"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                                )}
                                <span>{copy.rejectButton[lang]}</span>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>
          )}

          {/* TAB 2: GUARDIAN LINK REQUESTS */}
          {activeTab === 'links' && (
            <div className="space-y-5">
              <h2 className="text-sm font-medium text-zinc-200">
                {copy.linksHeading[lang]} ({linkRequests.length})
              </h2>

              {linksError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
                >
                  {linksError}
                </div>
              )}

              {linksSaved && (
                <div
                  role="status"
                  className="rounded-xl border border-[#D4F53C]/40 bg-[#D4F53C]/10 px-4 py-3 text-xs sm:text-sm text-[#D4F53C] flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{copy.savedMessage[lang]}</span>
                </div>
              )}

              {linksLoading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-sm text-zinc-400">
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>{copy.loadingMessage[lang]}</span>
                </div>
              ) : linkRequests.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-xs sm:text-sm text-zinc-400">
                  {copy.noLinkRequests[lang]}
                </div>
              ) : (
                <div className="space-y-3">
                  {linkRequests.map((req) => {
                    const busy = updatingLinkId === req.id;
                    const createdLabel = formatRequestDate(req.createdAt, lang);
                    return (
                      <div
                        key={req.id}
                        className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-medium text-white">
                              {req.guardianName}
                            </h3>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${getStatusClass(
                                req.status
                              )}`}
                            >
                              {getStatusLabel(req.status)}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 tabular-nums">
                            {linkCopy.phoneLabel[lang]}: {req.guardianPhone}
                            {createdLabel ? ` · ${createdLabel}` : ''}
                          </p>
                          <p className="text-xs text-zinc-300">
                            {copy.studentKeyLabel[lang]}:{' '}
                            <span className="text-white">
                              {formatStudentKeyPreview(req.studentKey)}
                            </span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {req.status !== 'approved' && (
                            <button
                              type="button"
                              disabled={updatingLinkId !== null}
                              onClick={() => handleOverrideLink(req, 'approved')}
                              className="px-4 py-2 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-xs font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
                            >
                              {busy ? (
                                <Loader2
                                  className="w-3.5 h-3.5 animate-spin"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              <span>{copy.overrideApprove[lang]}</span>
                            </button>
                          )}
                          {req.status !== 'rejected' && (
                            <button
                              type="button"
                              disabled={updatingLinkId !== null}
                              onClick={() => handleOverrideLink(req, 'rejected')}
                              className="px-4 py-2 rounded-full border border-rose-500/40 bg-rose-500/10 text-rose-200 text-xs font-medium hover:bg-rose-500/20 transition-colors inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
                            >
                              {busy ? (
                                <Loader2
                                  className="w-3.5 h-3.5 animate-spin"
                                  aria-hidden="true"
                                />
                              ) : (
                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              <span>{copy.overrideReject[lang]}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SCHOOL-WIDE NOTICES */}
          {activeTab === 'notices' && (
            <div className="space-y-6">
              <form
                onSubmit={handlePostNotice}
                noValidate
                className="rounded-2xl border border-white/15 bg-white/[0.03] p-5 space-y-4"
              >
                <h2 className="text-base font-medium text-white">
                  {copy.noticesHeading[lang]}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="admin-notice-title"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      {copy.noticeTitleLabel[lang]}
                    </label>
                    <input
                      id="admin-notice-title"
                      type="text"
                      maxLength={160}
                      value={noticeTitle}
                      onChange={(e) => {
                        setNoticeTitle(e.target.value);
                        setNoticesSaved(false);
                      }}
                      placeholder={copy.noticeTitlePlaceholder[lang]}
                      className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-notice-date"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      {copy.noticeDateLabel[lang]}
                    </label>
                    <input
                      id="admin-notice-date"
                      type="date"
                      value={noticeDate}
                      onChange={(e) => {
                        setNoticeDate(e.target.value);
                        setNoticesSaved(false);
                      }}
                      className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-notice-text"
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    {copy.noticeTextLabel[lang]}
                  </label>
                  <textarea
                    id="admin-notice-text"
                    rows={4}
                    maxLength={3000}
                    value={noticeText}
                    onChange={(e) => {
                      setNoticeText(e.target.value);
                      setNoticesSaved(false);
                    }}
                    placeholder={copy.noticeTextPlaceholder[lang]}
                    className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
                  />
                </div>

                {noticesError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
                  >
                    {noticesError}
                  </div>
                )}

                {noticesSaved && (
                  <div
                    role="status"
                    className="rounded-xl border border-[#D4F53C]/40 bg-[#D4F53C]/10 px-4 py-3 text-xs sm:text-sm text-[#D4F53C] flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{copy.savedMessage[lang]}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={postingNotice}
                  className="px-6 py-2.5 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-xs sm:text-sm font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {postingNotice ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Megaphone className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {postingNotice
                      ? copy.postingNotice[lang]
                      : copy.postNoticeButton[lang]}
                  </span>
                </button>
              </form>

              <div className="space-y-3">
                {noticesLoading ? (
                  <div className="py-6 flex items-center justify-center gap-2 text-sm text-zinc-400">
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>{copy.loadingMessage[lang]}</span>
                  </div>
                ) : notices.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-xs sm:text-sm text-zinc-400">
                    {copy.noNotices[lang]}
                  </div>
                ) : (
                  notices.map((notice) => {
                    const deleting = deletingNoticeId === notice.id;
                    return (
                      <div
                        key={notice.id}
                        className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <span className="text-[11px] font-medium text-[#D4F53C] tabular-nums">
                            {notice.date}
                          </span>
                          <h3 className="text-base font-medium text-white">
                            {notice.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-zinc-300 whitespace-pre-line leading-relaxed">
                            {notice.text}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={deletingNoticeId !== null}
                          onClick={() => handleDeleteNotice(notice.id)}
                          className="self-start shrink-0 px-3.5 py-1.5 rounded-full border border-white/20 text-zinc-300 text-xs font-medium hover:border-rose-400 hover:text-rose-200 transition-colors inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
                        >
                          {deleting ? (
                            <Loader2
                              className="w-3.5 h-3.5 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>{copy.deleteNoticeButton[lang]}</span>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
