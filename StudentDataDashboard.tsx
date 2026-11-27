import { useEffect, useMemo, useState } from 'react';
import { FirebaseError } from 'firebase/app';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Loader2,
  Megaphone,
  ShieldOff,
} from 'lucide-react';
import { siteContent } from '../../content';
import {
  calculateGrade,
  getTodayIsoDate,
  subscribeStudentAttendance,
  subscribeStudentHomework,
  subscribeStudentNotes,
  subscribeStudentResults,
} from '../../services/schoolOpsService';
import type {
  AttendanceRecord,
  AttendanceStatus,
  HomeworkRecord,
  Language,
  ResultRecord,
  SchoolNoticeRecord,
  TeacherNoteRecord,
} from '../../types';

export type DashboardTab =
  | 'overview'
  | 'results'
  | 'attendance'
  | 'notes'
  | 'homework'
  | 'notices';

interface StudentDataDashboardProps {
  lang: Language;
  studentKey: string;
  studentInfo: {
    name: string;
    class: string;
    section: string;
    roll: string;
    studentId: string;
  };
  notices: SchoolNoticeRecord[];
  accessRevoked?: boolean;
  onBack?: () => void;
}

function formatDisplayDate(isoDate: string, lang: Language): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return isoDate;
  }
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  try {
    return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(dateObj);
  } catch {
    return isoDate;
  }
}

function formatMonthTitle(ym: string, lang: Language): string {
  const [y, m] = ym.split('-').map(Number);
  if (!y || !m) return ym;
  const dateObj = new Date(y, m - 1, 1);
  try {
    return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
      month: 'long',
      year: 'numeric',
    }).format(dateObj);
  } catch {
    return ym;
  }
}

function shiftMonth(ym: string, delta: number): string {
  const [y, m] = ym.split('-').map(Number);
  if (!y || !m) return ym;
  const d = new Date(y, m - 1 + delta, 1);
  const ny = d.getFullYear();
  const nm = String(d.getMonth() + 1).padStart(2, '0');
  return `${ny}-${nm}`;
}

function isPermissionError(error: unknown): boolean {
  if (error instanceof FirebaseError) {
    return error.code === 'permission-denied';
  }
  if (error instanceof Error) {
    return error.message.toLowerCase().includes('permission');
  }
  return false;
}

export function StudentDataDashboard({
  lang,
  studentKey,
  studentInfo,
  notices,
  accessRevoked = false,
  onBack,
}: StudentDataDashboardProps) {
  const copy = siteContent.auth.dashboard;
  const welcomeCopy = siteContent.auth.welcome;
  const teacherCopy = siteContent.auth.teacherPanel;

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [permissionRevoked, setPermissionRevoked] = useState(false);

  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [results, setResults] = useState<ResultRecord[]>([]);
  const [notes, setNotes] = useState<TeacherNoteRecord[]>([]);
  const [homework, setHomework] = useState<HomeworkRecord[]>([]);

  const [attendanceLoaded, setAttendanceLoaded] = useState(false);
  const [resultsLoaded, setResultsLoaded] = useState(false);
  const [notesLoaded, setNotesLoaded] = useState(false);
  const [homeworkLoaded, setHomeworkLoaded] = useState(false);

  const todayIso = getTodayIsoDate();
  const currentMonth = todayIso.slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedExam, setSelectedExam] = useState<string>('');

  const isRevoked = accessRevoked || permissionRevoked;

  useEffect(() => {
    setPermissionRevoked(false);
  }, [studentKey]);

  useEffect(() => {
    if (!studentKey || isRevoked) {
      setAttendance([]);
      setResults([]);
      setNotes([]);
      setHomework([]);
      return undefined;
    }

    setAttendanceLoaded(false);
    setResultsLoaded(false);
    setNotesLoaded(false);
    setHomeworkLoaded(false);

    const handleSubError = (error: unknown) => {
      if (isPermissionError(error)) {
        setPermissionRevoked(true);
        setAttendance([]);
        setResults([]);
        setNotes([]);
        setHomework([]);
      }
      setAttendanceLoaded(true);
      setResultsLoaded(true);
      setNotesLoaded(true);
      setHomeworkLoaded(true);
    };

    const unsubAtt = subscribeStudentAttendance(
      studentKey,
      (items) => {
        setAttendance(items);
        setAttendanceLoaded(true);
      },
      handleSubError
    );

    const unsubRes = subscribeStudentResults(
      studentKey,
      (items) => {
        setResults(items);
        setResultsLoaded(true);
      },
      handleSubError
    );

    const unsubNotes = subscribeStudentNotes(
      studentKey,
      (items) => {
        setNotes(items);
        setNotesLoaded(true);
      },
      handleSubError
    );

    const unsubHw = subscribeStudentHomework(
      studentKey,
      (items) => {
        setHomework(items);
        setHomeworkLoaded(true);
      },
      handleSubError
    );

    return () => {
      unsubAtt();
      unsubRes();
      unsubNotes();
      unsubHw();
    };
  }, [studentKey, isRevoked]);

  const getClassLabel = (value: string) =>
    siteContent.auth.classOptions.find((o) => o.value === value)?.label[lang] ??
    value;

  const getSectionLabel = (value: string) =>
    siteContent.auth.sectionOptions.find((o) => o.value === value)?.label[lang] ??
    value;

  const getExamLabel = (value: string) =>
    siteContent.auth.examOptions.find((o) => o.value === value)?.label[lang] ??
    value;

  const getCategoryLabel = (value: string) =>
    siteContent.auth.noteCategoryOptions.find((o) => o.value === value)?.label[
      lang
    ] ?? value;

  const getStatusLabel = (status: AttendanceStatus) => {
    switch (status) {
      case 'present':
        return teacherCopy.presentLabel[lang];
      case 'absent':
        return teacherCopy.absentLabel[lang];
      case 'late':
        return teacherCopy.lateLabel[lang];
    }
  };

  // Attendance computations
  const todayRecord = useMemo(
    () => attendance.find((a) => a.date === todayIso) ?? null,
    [attendance, todayIso]
  );

  const currentMonthAttendance = useMemo(() => {
    const records = attendance.filter((a) => a.date.startsWith(currentMonth));
    const present = records.filter((r) => r.status === 'present').length;
    const late = records.filter((r) => r.status === 'late').length;
    const absent = records.filter((r) => r.status === 'absent').length;
    const total = records.length;
    const attended = present + late;
    const pct = total > 0 ? Math.round((attended / total) * 100) : null;
    return { present, late, absent, total, attended, pct };
  }, [attendance, currentMonth]);

  // Calendar computations for selectedMonth
  const selectedMonthCalendar = useMemo(() => {
    const [y, m] = selectedMonth.split('-').map(Number);
    const year = y || new Date().getFullYear();
    const monthIdx = (m || 1) - 1;
    const firstDayWeekday = new Date(year, monthIdx, 1).getDay();
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

    const byDate: Record<string, AttendanceStatus> = {};
    let present = 0;
    let absent = 0;
    let late = 0;

    for (const r of attendance) {
      if (r.date.startsWith(selectedMonth)) {
        byDate[r.date] = r.status;
        if (r.status === 'present') present += 1;
        else if (r.status === 'absent') absent += 1;
        else if (r.status === 'late') late += 1;
      }
    }

    const total = present + absent + late;
    const pct = total > 0 ? Math.round(((present + late) / total) * 100) : null;

    return {
      year,
      monthIdx,
      firstDayWeekday,
      daysInMonth,
      byDate,
      present,
      absent,
      late,
      total,
      pct,
    };
  }, [attendance, selectedMonth]);

  // Results computations
  const availableExams = useMemo(() => {
    const unique = Array.from(new Set(results.map((r) => r.examName)));
    const order = siteContent.auth.examOptions.map((o) => o.value);
    return unique.sort((a, b) => {
      const idxA = order.indexOf(a);
      const idxB = order.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });
  }, [results]);

  const latestExamName = results[0]?.examName ?? '';

  useEffect(() => {
    if (availableExams.length === 0) {
      setSelectedExam('');
      return;
    }
    if (!selectedExam || !availableExams.includes(selectedExam)) {
      setSelectedExam(latestExamName || availableExams[0]);
    }
  }, [availableExams, latestExamName, selectedExam]);

  const filteredResults = useMemo(() => {
    if (!selectedExam) return [];
    return results
      .filter((r) => r.examName === selectedExam)
      .sort((a, b) => a.subject.localeCompare(b.subject));
  }, [results, selectedExam]);

  const selectedExamTotals = useMemo(() => {
    const totalMarks = filteredResults.reduce((sum, r) => sum + r.marks, 0);
    const totalFullMarks = filteredResults.reduce(
      (sum, r) => sum + r.fullMarks,
      0
    );
    const overallGrade = calculateGrade(totalMarks, totalFullMarks);
    return { totalMarks, totalFullMarks, overallGrade };
  }, [filteredResults]);

  const latestExamSummary = useMemo(() => {
    if (!latestExamName) return null;
    const rows = results.filter((r) => r.examName === latestExamName);
    const totalMarks = rows.reduce((sum, r) => sum + r.marks, 0);
    const totalFullMarks = rows.reduce((sum, r) => sum + r.fullMarks, 0);
    const overallGrade = calculateGrade(totalMarks, totalFullMarks);
    return {
      examName: latestExamName,
      subjectCount: rows.length,
      totalMarks,
      totalFullMarks,
      overallGrade,
    };
  }, [results, latestExamName]);

  const initialLoading =
    !isRevoked &&
    (!attendanceLoaded || !resultsLoaded || !notesLoaded || !homeworkLoaded);

  if (isRevoked) {
    return (
      <div className="space-y-5">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{copy.backToChildren[lang]}</span>
          </button>
        )}

        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-6 sm:p-8 text-center space-y-3">
          <ShieldOff
            className="w-8 h-8 text-rose-300 mx-auto"
            aria-hidden="true"
          />
          <h2 className="text-xl sm:text-2xl font-light text-white">
            {copy.accessRemovedTitle[lang]}
          </h2>
          <p className="text-xs sm:text-sm text-rose-100/90 max-w-md mx-auto leading-relaxed">
            {copy.accessRemovedMessage[lang]}
          </p>
        </div>
      </div>
    );
  }

  const tabs: Array<{
    id: DashboardTab;
    label: string;
    icon: typeof LayoutDashboard;
  }> = [
    { id: 'overview', label: copy.tabs.overview[lang], icon: LayoutDashboard },
    { id: 'results', label: copy.tabs.results[lang], icon: ClipboardList },
    { id: 'attendance', label: copy.tabs.attendance[lang], icon: CalendarCheck },
    { id: 'notes', label: copy.tabs.notes[lang], icon: FileText },
    { id: 'homework', label: copy.tabs.homework[lang], icon: BookOpen },
    { id: 'notices', label: copy.tabs.notices[lang], icon: Megaphone },
  ];

  return (
    <div className="space-y-5">
      {/* Optional Back link & Student Identity Header */}
      <div className="space-y-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#D4F53C] hover:text-[#e1fa67] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{copy.backToChildren[lang]}</span>
          </button>
        )}

        <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3">
          <div>
            <h2 className="text-lg sm:text-xl font-medium text-white">
              {studentInfo.name}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-zinc-400">
              {getClassLabel(studentInfo.class)} ·{' '}
              {getSectionLabel(studentInfo.section)} ·{' '}
              {welcomeCopy.rollLabel[lang]}{' '}
              <span className="tabular-nums text-zinc-200">
                {studentInfo.roll}
              </span>{' '}
              · {welcomeCopy.studentIdLabel[lang]}{' '}
              <span className="tabular-nums text-zinc-200">
                {studentInfo.studentId}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Horizontally Scrollable Tabs */}
      <div
        role="tablist"
        aria-label={copy.tabs.overview[lang]}
        className="flex items-center gap-2 overflow-x-auto pb-3 border-b border-white/10 -mx-1 px-1"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] ${
                active
                  ? 'bg-[#D4F53C] text-[#0B0B0C]'
                  : 'bg-white/5 text-zinc-300 border border-white/10 hover:text-white hover:border-white/25'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {initialLoading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-sm text-zinc-400">
          <Loader2 className="w-4 h-4 animate-spin text-[#D4F53C]" aria-hidden="true" />
          <span>{copy.loading[lang]}</span>
        </div>
      ) : (
        <>
          {/* 1. OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Today's Attendance Large Badge */}
                <div className="rounded-2xl border border-white/15 bg-white/[0.03] p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-400">
                      {copy.overview.todayAttendanceLabel[lang]}
                    </span>
                    <span className="text-xs text-zinc-400 tabular-nums">
                      {formatDisplayDate(todayIso, lang)}
                    </span>
                  </div>

                  <div>
                    {todayRecord ? (
                      <span
                        className={`inline-flex items-center px-5 py-2.5 rounded-2xl text-lg sm:text-xl font-medium border ${
                          todayRecord.status === 'present'
                            ? 'bg-[#D4F53C]/15 text-[#D4F53C] border-[#D4F53C]/50'
                            : todayRecord.status === 'absent'
                              ? 'bg-rose-500/15 text-rose-200 border-rose-500/45'
                              : 'bg-amber-400/15 text-amber-200 border-amber-400/45'
                        }`}
                      >
                        {getStatusLabel(todayRecord.status)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-4 py-2 rounded-xl text-sm font-medium border border-white/15 bg-white/5 text-zinc-300">
                        {copy.overview.notMarkedToday[lang]}
                      </span>
                    )}
                  </div>
                </div>

                {/* This Month's Attendance Percentage */}
                <div className="rounded-2xl border border-white/15 bg-white/[0.03] p-5 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-400">
                      {copy.overview.monthAttendanceLabel[lang]}
                    </span>
                    <span className="text-xs text-zinc-400">
                      {formatMonthTitle(currentMonth, lang)}
                    </span>
                  </div>

                  {currentMonthAttendance.pct !== null ? (
                    <div>
                      <p className="text-3xl sm:text-4xl font-light tracking-tight text-white tabular-nums">
                        {currentMonthAttendance.pct}%
                      </p>
                      <p className="mt-1 text-xs text-zinc-400 tabular-nums">
                        {currentMonthAttendance.attended}/
                        {currentMonthAttendance.total}{' '}
                        {copy.overview.attendedSummary[lang]}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs sm:text-sm text-zinc-400">
                      {copy.overview.monthAttendanceEmpty[lang]}
                    </p>
                  )}
                </div>
              </div>

              {/* Latest Result Summary */}
              <div className="rounded-2xl border border-white/15 bg-white/[0.03] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-zinc-400">
                    {copy.overview.latestResultLabel[lang]}
                  </span>
                  {latestExamSummary && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('results')}
                      className="text-xs font-medium text-[#D4F53C] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{copy.overview.viewAllResults[lang]}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {latestExamSummary ? (
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-base sm:text-lg font-medium text-white">
                        {getExamLabel(latestExamSummary.examName)}
                      </p>
                      <p className="mt-0.5 text-xs sm:text-sm text-zinc-400 tabular-nums">
                        {copy.results.totalLabel[lang]}:{' '}
                        <span className="text-zinc-200 font-medium">
                          {latestExamSummary.totalMarks} /{' '}
                          {latestExamSummary.totalFullMarks}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-400">
                        {copy.results.overallGradeLabel[lang]}
                      </span>
                      <span
                        className={`px-3.5 py-1.5 rounded-full text-sm font-semibold border tabular-nums ${
                          latestExamSummary.overallGrade === 'F'
                            ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                            : 'bg-[#D4F53C]/15 text-[#D4F53C] border-[#D4F53C]/45'
                        }`}
                      >
                        {latestExamSummary.overallGrade}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs sm:text-sm text-zinc-400">
                    {copy.results.empty[lang]}
                  </p>
                )}
              </div>

              {/* Latest Teacher Note */}
              <div className="rounded-2xl border border-white/15 bg-white/[0.03] p-5 space-y-2.5">
                <span className="block text-xs font-medium text-zinc-400">
                  {copy.overview.latestNoteLabel[lang]}
                </span>

                {notes.length > 0 ? (
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-[#D4F53C] tabular-nums">
                          {formatDisplayDate(notes[0].date, lang)}
                        </span>
                        {notes[0].category && (
                          <span className="px-2 py-0.5 rounded-full border border-white/15 bg-white/5 text-zinc-200 text-[11px]">
                            {getCategoryLabel(notes[0].category)}
                          </span>
                        )}
                      </div>
                      <span className="text-zinc-400">
                        {copy.notes.byTeacherPrefix[lang]} {notes[0].teacherName}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-200 whitespace-pre-line leading-relaxed">
                      {notes[0].text}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs sm:text-sm text-zinc-400">
                    {copy.notes.empty[lang]}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 2. RESULTS TAB */}
          {activeTab === 'results' && (
            <div className="space-y-4">
              {results.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center text-xs sm:text-sm text-zinc-400">
                  {copy.results.empty[lang]}
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div className="w-full sm:w-64">
                      <label
                        htmlFor="dashboard-exam-select"
                        className="block text-xs font-medium text-zinc-300 mb-1.5"
                      >
                        {copy.results.selectExamLabel[lang]}
                      </label>
                      <select
                        id="dashboard-exam-select"
                        value={selectedExam}
                        onChange={(e) => setSelectedExam(e.target.value)}
                        className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                      >
                        {availableExams.map((exam) => (
                          <option key={exam} value={exam}>
                            {getExamLabel(exam)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-white/15 bg-white/[0.02]">
                    <table className="w-full min-w-[440px] text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 text-xs text-zinc-400">
                          <th className="py-3 px-4 font-medium">
                            {copy.results.subjectHeader[lang]}
                          </th>
                          <th className="py-3 px-4 font-medium text-right">
                            {copy.results.marksHeader[lang]}
                          </th>
                          <th className="py-3 px-4 font-medium text-right">
                            {copy.results.fullMarksHeader[lang]}
                          </th>
                          <th className="py-3 px-4 font-medium text-right">
                            {copy.results.gradeHeader[lang]}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 text-sm">
                        {filteredResults.map((row) => (
                          <tr key={row.id} className="hover:bg-white/[0.02]">
                            <td className="py-3 px-4 text-white font-medium">
                              {row.subject}
                            </td>
                            <td className="py-3 px-4 text-right text-zinc-200 tabular-nums">
                              {row.marks}
                            </td>
                            <td className="py-3 px-4 text-right text-zinc-400 tabular-nums">
                              {row.fullMarks}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border tabular-nums ${
                                  row.grade === 'F'
                                    ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                                    : 'bg-[#D4F53C]/15 text-[#D4F53C] border-[#D4F53C]/35'
                                }`}
                              >
                                {row.grade}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t border-white/20 bg-white/[0.04] text-sm font-medium">
                          <td className="py-3.5 px-4 text-white">
                            {copy.results.totalLabel[lang]}
                          </td>
                          <td className="py-3.5 px-4 text-right text-white tabular-nums">
                            {selectedExamTotals.totalMarks}
                          </td>
                          <td className="py-3.5 px-4 text-right text-zinc-300 tabular-nums">
                            {selectedExamTotals.totalFullMarks}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="text-[11px] text-zinc-400 hidden sm:inline">
                                {copy.results.overallGradeLabel[lang]}:
                              </span>
                              <span
                                className={`inline-flex px-3 py-0.5 rounded-full text-xs font-semibold border tabular-nums ${
                                  selectedExamTotals.overallGrade === 'F'
                                    ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                                    : 'bg-[#D4F53C] text-[#0B0B0C] border-[#D4F53C]'
                                }`}
                              >
                                {selectedExamTotals.overallGrade}
                              </span>
                            </span>
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {/* 3. ATTENDANCE TAB */}
          {activeTab === 'attendance' && (
            <div className="space-y-4">
              {/* Month Selector */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={copy.attendance.prevMonth[lang]}
                    onClick={() =>
                      setSelectedMonth((prev) => shiftMonth(prev, -1))
                    }
                    className="w-9 h-9 rounded-full border border-white/15 bg-white/5 text-zinc-200 hover:border-white/35 hover:text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <span className="min-w-[140px] text-center text-sm sm:text-base font-medium text-white">
                    {formatMonthTitle(selectedMonth, lang)}
                  </span>

                  <button
                    type="button"
                    aria-label={copy.attendance.nextMonth[lang]}
                    onClick={() =>
                      setSelectedMonth((prev) => shiftMonth(prev, 1))
                    }
                    className="w-9 h-9 rounded-full border border-white/15 bg-white/5 text-zinc-200 hover:border-white/35 hover:text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div>
                  <label htmlFor="attendance-month-picker" className="sr-only">
                    {copy.attendance.selectMonthLabel[lang]}
                  </label>
                  <input
                    id="attendance-month-picker"
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => {
                      if (e.target.value) setSelectedMonth(e.target.value);
                    }}
                    className="rounded-xl bg-[#191A1E] border border-white/15 px-3 py-2 text-xs sm:text-sm text-white tabular-nums focus:border-[#D4F53C] focus:outline-none"
                  />
                </div>
              </div>

              {/* Monthly Totals */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                <div className="rounded-xl border border-[#D4F53C]/30 bg-[#D4F53C]/10 p-3">
                  <span className="block text-[11px] text-[#D4F53C]">
                    {copy.attendance.presentCountLabel[lang]}
                  </span>
                  <span className="mt-1 block text-lg font-medium text-white tabular-nums">
                    {selectedMonthCalendar.present}
                  </span>
                </div>
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3">
                  <span className="block text-[11px] text-rose-200">
                    {copy.attendance.absentCountLabel[lang]}
                  </span>
                  <span className="mt-1 block text-lg font-medium text-white tabular-nums">
                    {selectedMonthCalendar.absent}
                  </span>
                </div>
                <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3">
                  <span className="block text-[11px] text-amber-200">
                    {copy.attendance.lateCountLabel[lang]}
                  </span>
                  <span className="mt-1 block text-lg font-medium text-white tabular-nums">
                    {selectedMonthCalendar.late}
                  </span>
                </div>
                <div className="rounded-xl border border-white/15 bg-white/[0.03] p-3">
                  <span className="block text-[11px] text-zinc-400">
                    {copy.attendance.totalDaysLabel[lang]}
                  </span>
                  <span className="mt-1 block text-lg font-medium text-white tabular-nums">
                    {selectedMonthCalendar.total}
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-1 rounded-xl border border-white/15 bg-white/[0.03] p-3">
                  <span className="block text-[11px] text-zinc-400">
                    {copy.attendance.rateLabel[lang]}
                  </span>
                  <span className="mt-1 block text-lg font-medium text-white tabular-nums">
                    {selectedMonthCalendar.pct !== null
                      ? `${selectedMonthCalendar.pct}%`
                      : '—'}
                  </span>
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="rounded-2xl border border-white/15 bg-white/[0.02] p-3 sm:p-4 space-y-2">
                <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
                  {copy.attendance.weekdaysShort[lang].map((dayName) => (
                    <div
                      key={dayName}
                      className="py-1 text-[11px] font-medium text-zinc-400"
                    >
                      {dayName}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1 sm:gap-2">
                  {Array.from({
                    length: selectedMonthCalendar.firstDayWeekday,
                  }).map((_, idx) => (
                    <div key={`empty-${idx}`} className="min-h-[44px] sm:min-h-[54px]" />
                  ))}

                  {Array.from({
                    length: selectedMonthCalendar.daysInMonth,
                  }).map((_, idx) => {
                    const dayNum = idx + 1;
                    const iso = `${selectedMonth}-${String(dayNum).padStart(
                      2,
                      '0'
                    )}`;
                    const status = selectedMonthCalendar.byDate[iso];
                    const isToday = iso === todayIso;

                    let cellClass =
                      'border-white/10 bg-white/[0.02] text-zinc-400';
                    let dotClass = '';
                    let shortMark = '';

                    if (status === 'present') {
                      cellClass =
                        'border-[#D4F53C]/45 bg-[#D4F53C]/15 text-white';
                      dotClass = 'bg-[#D4F53C]';
                      shortMark = teacherCopy.presentLabel[lang];
                    } else if (status === 'absent') {
                      cellClass =
                        'border-rose-500/45 bg-rose-500/15 text-rose-100';
                      dotClass = 'bg-rose-400';
                      shortMark = teacherCopy.absentLabel[lang];
                    } else if (status === 'late') {
                      cellClass =
                        'border-amber-400/45 bg-amber-400/15 text-amber-100';
                      dotClass = 'bg-amber-400';
                      shortMark = teacherCopy.lateLabel[lang];
                    }

                    return (
                      <div
                        key={iso}
                        title={`${iso}${status ? ` — ${getStatusLabel(status)}` : ''}`}
                        className={`min-h-[44px] sm:min-h-[54px] rounded-xl border p-1.5 sm:p-2 flex flex-col justify-between ${cellClass} ${
                          isToday ? 'ring-1 ring-white/70' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-medium tabular-nums">
                            {dayNum}
                          </span>
                          {dotClass && (
                            <span
                              className={`w-2 h-2 rounded-full ${dotClass}`}
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        {shortMark && (
                          <span className="hidden sm:block text-[10px] leading-none truncate opacity-90">
                            {shortMark}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {selectedMonthCalendar.total === 0 && (
                <p className="text-xs sm:text-sm text-zinc-400 text-center py-2">
                  {copy.attendance.emptyMonth[lang]}
                </p>
              )}
            </div>
          )}

          {/* 4. TEACHER NOTES TAB */}
          {activeTab === 'notes' && (
            <div className="space-y-3">
              {notes.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center text-xs sm:text-sm text-zinc-400">
                  {copy.notes.empty[lang]}
                </div>
              ) : (
                notes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 sm:p-5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[#D4F53C] font-medium tabular-nums">
                          {formatDisplayDate(note.date, lang)}
                        </span>
                        {note.category && (
                          <span className="px-2.5 py-0.5 rounded-full border border-white/15 bg-white/5 text-zinc-200 text-[11px]">
                            {getCategoryLabel(note.category)}
                          </span>
                        )}
                      </div>
                      <span className="text-zinc-400">
                        {copy.notes.byTeacherPrefix[lang]} {note.teacherName}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-200 whitespace-pre-line leading-relaxed">
                      {note.text}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 5. HOMEWORK TAB */}
          {activeTab === 'homework' && (
            <div className="space-y-3">
              {homework.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center text-xs sm:text-sm text-zinc-400">
                  {copy.homework.empty[lang]}
                </div>
              ) : (
                homework.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 sm:p-5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-medium text-white">
                        {item.subject}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full border border-[#D4F53C]/35 bg-[#D4F53C]/10 text-[#D4F53C] text-[11px] font-medium tabular-nums">
                        {copy.homework.duePrefix[lang]}:{' '}
                        {formatDisplayDate(item.dueDate, lang)}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-200 whitespace-pre-line leading-relaxed">
                      {item.text}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {copy.notes.byTeacherPrefix[lang]} {item.teacherName}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 6. NOTICES TAB */}
          {activeTab === 'notices' && (
            <div className="space-y-3">
              {notices.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center text-xs sm:text-sm text-zinc-400">
                  {copy.notices.empty[lang]}
                </div>
              ) : (
                notices.map((notice) => (
                  <div
                    key={notice.id}
                    className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 sm:p-5 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-medium text-white">
                        {notice.title}
                      </h3>
                      <span className="text-xs text-[#D4F53C] tabular-nums">
                        {formatDisplayDate(notice.date, lang)}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-300 whitespace-pre-line leading-relaxed">
                      {notice.text}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
