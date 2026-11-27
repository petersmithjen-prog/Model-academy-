import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Clock,
  Loader2,
  LogOut,
  Megaphone,
} from 'lucide-react';
import { siteContent } from '../../content';
import {
  buildStudentRegistryKey,
  logoutUser,
} from '../../services/authService';
import {
  getLatestRequestForStudentKey,
  subscribeGuardianLinkRequests,
  subscribeStudentLinkRequests,
} from '../../services/linkRequestService';
import { subscribeNotices } from '../../services/schoolOpsService';
import type {
  GuardianChild,
  Language,
  LinkRequestRecord,
  SchoolNoticeRecord,
  UserProfile,
} from '../../types';
import { GuardianChildrenPanel } from './GuardianChildrenPanel';
import { Profile } from './Profile';
import { StudentDataDashboard } from './StudentDataDashboard';
import { StudentRequestsPanel } from './StudentRequestsPanel';

interface WelcomePageProps {
  uid: string;
  lang: Language;
  profile: UserProfile;
  onToggleLanguage: (lang: Language) => void;
  onBackToSite: () => void;
  onLoggedOut: () => void;
  onProfileUpdated: (updated: UserProfile) => void;
  onOpenAdminPanel?: () => void;
  onOpenTeacherPanel?: () => void;
}

export function WelcomePage({
  uid,
  lang,
  profile,
  onToggleLanguage,
  onBackToSite,
  onLoggedOut,
  onProfileUpdated,
  onOpenAdminPanel,
  onOpenTeacherPanel,
}: WelcomePageProps) {
  const copy = siteContent.auth.welcome;
  const linkCopy = siteContent.auth.linkFlow;
  const noticesCopy = siteContent.auth.portalNotices;
  const roleLabel =
    siteContent.auth.roles[profile.role]?.title[lang] ?? profile.role;
  const [loggingOut, setLoggingOut] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'requests' | 'profile'>(
    'overview'
  );
  const [linkRequests, setLinkRequests] = useState<LinkRequestRecord[]>([]);
  const [notices, setNotices] = useState<SchoolNoticeRecord[]>([]);
  const [selectedChild, setSelectedChild] = useState<{
    child: GuardianChild;
    studentKey: string;
  } | null>(null);

  const isUnapprovedTeacher =
    profile.role === 'teacher' && profile.approved !== true;

  const studentKey =
    profile.role === 'student'
      ? profile.studentKey ||
        buildStudentRegistryKey(profile.class, profile.roll, profile.studentId)
      : null;

  useEffect(() => {
    if (!uid) return;

    if (profile.role === 'guardian') {
      return subscribeGuardianLinkRequests(uid, setLinkRequests);
    }

    if (profile.role === 'student' && studentKey) {
      return subscribeStudentLinkRequests(studentKey, setLinkRequests);
    }

    setLinkRequests([]);
    return undefined;
  }, [uid, profile.role, studentKey]);

  useEffect(() => {
    if (!uid || isUnapprovedTeacher) {
      setNotices([]);
      return undefined;
    }
    return subscribeNotices(setNotices, () => setNotices([]));
  }, [uid, isUnapprovedTeacher]);

  const pendingStudentRequestsCount =
    profile.role === 'student'
      ? linkRequests.filter((r) => r.status === 'pending').length
      : 0;

  const approvedGuardians =
    profile.role === 'student'
      ? linkRequests.filter((r) => r.status === 'approved')
      : [];

  const selectedChildLatestReq =
    profile.role === 'guardian' && selectedChild
      ? getLatestRequestForStudentKey(linkRequests, selectedChild.studentKey)
      : null;

  const selectedChildAccessRevoked =
    Boolean(selectedChild) && selectedChildLatestReq?.status !== 'approved';

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutUser();
      onLoggedOut();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div
      className={`min-h-[100dvh] bg-[#0B0B0C] text-white flex flex-col ${
        lang === 'bn' ? 'font-bn' : 'font-en'
      }`}
    >
      {/* Top Bar */}
      <header className="border-b border-white/10 bg-[#0B0B0C]/90">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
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

          <div className="flex items-center gap-2.5 sm:gap-3">
            {profile.role === 'student' && (
              <button
                type="button"
                onClick={() => setActiveTab('requests')}
                aria-label={linkCopy.bellAriaLabel[lang]}
                className={`relative w-9 h-9 rounded-full inline-flex items-center justify-center border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] ${
                  activeTab === 'requests'
                    ? 'border-[#D4F53C] bg-[#D4F53C]/15 text-[#D4F53C]'
                    : 'border-white/15 bg-white/5 text-zinc-200 hover:border-white/35 hover:text-white'
                }`}
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {pendingStudentRequestsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-semibold leading-none inline-flex items-center justify-center tabular-nums">
                    {pendingStudentRequestsCount}
                  </span>
                )}
              </button>
            )}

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
              <span>{loggingOut ? copy.loggingOut[lang] : copy.logout[lang]}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12 sm:py-16">
        {isUnapprovedTeacher ? (
          <div className="w-full max-w-xl rounded-3xl border border-white/15 bg-[#121316] p-7 sm:p-10">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#D4F53C]">
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{copy.pendingApprovalTitle[lang]}</span>
            </div>

            <h1 className="mt-4 text-2xl sm:text-4xl font-light tracking-[-0.03em] text-white text-balance">
              {copy.pendingApprovalMessage[lang]}
            </h1>

            <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="px-6 py-3 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-sm font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {loggingOut ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{loggingOut ? copy.loggingOut[lang] : copy.logout[lang]}</span>
              </button>

              <button
                type="button"
                onClick={onBackToSite}
                className="px-6 py-3 rounded-full border border-white/25 text-white text-sm font-medium hover:border-white hover:bg-white/5 transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{copy.backToSite[lang]}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-4xl rounded-3xl border border-white/15 bg-[#121316] p-5 sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs sm:text-sm font-medium text-[#D4F53C] tracking-wide">
                  {copy.roleLabel[lang]} · {roleLabel}
                </p>

                <h1 className="mt-2 text-3xl sm:text-4xl font-light tracking-[-0.03em] text-white text-balance">
                  {copy.greetingPrefix[lang]} {profile.name || roleLabel}
                </h1>
              </div>

              {profile.role !== 'admin' && (
                <div
                  role="tablist"
                  className="inline-flex items-center rounded-full bg-white/5 border border-white/15 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'overview'}
                    onClick={() => {
                      setSelectedChild(null);
                      setActiveTab('overview');
                    }}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      activeTab === 'overview'
                        ? 'bg-[#D4F53C] text-[#0B0B0C]'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    {copy.overviewTab[lang]}
                  </button>

                  {profile.role === 'student' && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === 'requests'}
                      onClick={() => setActiveTab('requests')}
                      className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                        activeTab === 'requests'
                          ? 'bg-[#D4F53C] text-[#0B0B0C]'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      <span>{linkCopy.requestsTab[lang]}</span>
                      {pendingStudentRequestsCount > 0 && (
                        <span className="min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-semibold inline-flex items-center justify-center tabular-nums">
                          {pendingStudentRequestsCount}
                        </span>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'profile'}
                    onClick={() => {
                      setSelectedChild(null);
                      setActiveTab('profile');
                    }}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      activeTab === 'profile'
                        ? 'bg-[#D4F53C] text-[#0B0B0C]'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    {copy.profileTab[lang]}
                  </button>
                </div>
              )}
            </div>

            {activeTab === 'requests' && profile.role === 'student' ? (
              <div className="mt-6 pt-6 border-t border-white/10">
                <StudentRequestsPanel lang={lang} requests={linkRequests} />
              </div>
            ) : activeTab === 'profile' && profile.role !== 'admin' ? (
              <div className="mt-6 pt-6 border-t border-white/10">
                <Profile
                  uid={uid}
                  lang={lang}
                  profile={profile}
                  approvedGuardians={approvedGuardians}
                  onProfileUpdated={onProfileUpdated}
                />
              </div>
            ) : profile.role === 'student' && studentKey ? (
              <div className="mt-6 pt-6 border-t border-white/10">
                <StudentDataDashboard
                  lang={lang}
                  studentKey={studentKey}
                  studentInfo={profile}
                  notices={notices}
                />
              </div>
            ) : profile.role === 'guardian' && selectedChild ? (
              <div className="mt-6 pt-6 border-t border-white/10">
                <StudentDataDashboard
                  lang={lang}
                  studentKey={selectedChild.studentKey}
                  studentInfo={selectedChild.child}
                  notices={notices}
                  accessRevoked={selectedChildAccessRevoked}
                  onBack={() => setSelectedChild(null)}
                />
              </div>
            ) : (
              <>
                {profile.role === 'admin' && onOpenAdminPanel && (
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={onOpenAdminPanel}
                      className="px-5 py-2.5 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-xs sm:text-sm font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>{siteContent.auth.adminPanel.openButton[lang]}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {profile.role === 'teacher' &&
                  profile.approved === true &&
                  onOpenTeacherPanel && (
                    <div className="mt-5">
                      <button
                        type="button"
                        onClick={onOpenTeacherPanel}
                        className="px-5 py-2.5 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-xs sm:text-sm font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center gap-2 cursor-pointer"
                      >
                        <span>{siteContent.auth.teacherPanel.openButton[lang]}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                {profile.role === 'teacher' && (
                  <dl className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <dt className="text-xs text-zinc-500">
                        {copy.designationLabel[lang]}
                      </dt>
                      <dd className="mt-1 text-zinc-200">
                        {profile.designation}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-zinc-500">
                        {copy.subjectsLabel[lang]}
                      </dt>
                      <dd className="mt-1 text-zinc-200">{profile.subjects}</dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-zinc-500">
                        {copy.classesLabel[lang]}
                      </dt>
                      <dd className="mt-1 text-zinc-200">
                        {profile.classes.join(', ')}
                      </dd>
                    </div>
                    {profile.employeeId && (
                      <div>
                        <dt className="text-xs text-zinc-500">
                          {copy.employeeIdLabel[lang]}
                        </dt>
                        <dd className="mt-1 text-zinc-200 tabular-nums">
                          {profile.employeeId}
                        </dd>
                      </div>
                    )}
                    <div>
                      <dt className="text-xs text-zinc-500">
                        {copy.phoneLabel[lang]}
                      </dt>
                      <dd className="mt-1 text-zinc-200 tabular-nums">
                        {profile.phone}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-zinc-500">
                        {copy.emailLabel[lang]}
                      </dt>
                      <dd className="mt-1 text-zinc-200 break-all">
                        {profile.email}
                      </dd>
                    </div>
                  </dl>
                )}

                {profile.role === 'guardian' && (
                  <>
                    <dl className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div>
                        <dt className="text-xs text-zinc-500">
                          {copy.phoneLabel[lang]}
                        </dt>
                        <dd className="mt-1 text-zinc-200 tabular-nums">
                          {profile.phone}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-zinc-500">
                          {copy.emailLabel[lang]}
                        </dt>
                        <dd className="mt-1 text-zinc-200 break-all">
                          {profile.email}
                        </dd>
                      </div>
                    </dl>

                    <GuardianChildrenPanel
                      uid={uid}
                      lang={lang}
                      profile={profile}
                      requests={linkRequests}
                      onSelectChild={(child, key) =>
                        setSelectedChild({ child, studentKey: key })
                      }
                    />
                  </>
                )}

                {/* School-wide Notices */}
                <section className="mt-8 pt-6 border-t border-white/10 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#D4F53C]">
                    <Megaphone className="w-4 h-4" aria-hidden="true" />
                    <h2>{noticesCopy.heading[lang]}</h2>
                  </div>

                  {notices.length === 0 ? (
                    <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs sm:text-sm text-zinc-400">
                      {noticesCopy.empty[lang]}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {notices.slice(0, 5).map((notice) => (
                        <div
                          key={notice.id}
                          className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 space-y-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-medium text-white">
                              {notice.title}
                            </h3>
                            <span className="text-[11px] text-[#D4F53C] tabular-nums">
                              {notice.date}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-300 whitespace-pre-line leading-relaxed">
                            {notice.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="px-6 py-3 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-sm font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {loggingOut ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{loggingOut ? copy.loggingOut[lang] : copy.logout[lang]}</span>
              </button>

              <button
                type="button"
                onClick={onBackToSite}
                className="px-6 py-3 rounded-full border border-white/25 text-white text-sm font-medium hover:border-white hover:bg-white/5 transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{copy.backToSite[lang]}</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
