import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CalendarCheck,
  CheckCheck,
  CheckCircle2,
  ClipboardList,
  FileText,
  Loader2,
  LogOut,
  UserCircle2,
  Users,
} from 'lucide-react';
import { siteContent } from '../../content';
import { logoutUser, mapAuthError } from '../../services/authService';
import {
  calculateGrade,
  fetchAttendanceForClassDate,
  fetchClassHomework,
  fetchResultsForClassExamSubject,
  fetchStudentNotes,
  fetchStudentsByClassSection,
  getTodayIsoDate,
  saveAttendanceBatch,
  saveClassHomework,
  saveResultsBatch,
  saveTeacherNote,
} from '../../services/schoolOpsService';
import type {
  AttendanceStatus,
  HomeworkRecord,
  Language,
  StudentRosterEntry,
  TeacherNoteRecord,
  TeacherUserProfile,
} from '../../types';

interface TeacherPanelProps {
  uid: string;
  lang: Language;
  profile: TeacherUserProfile;
  onToggleLanguage: (lang: Language) => void;
  onOpenAccount: () => void;
  onBackToSite: () => void;
  onLoggedOut: () => void;
}

type TeacherTab = 'attendance' | 'results' | 'notes' | 'homework';

interface ResultDraft {
  marks: string;
  fullMarks: string;
}

export function TeacherPanel({
  uid,
  lang,
  profile,
  onToggleLanguage,
  onOpenAccount,
  onBackToSite,
  onLoggedOut,
}: TeacherPanelProps) {
  const copy = siteContent.auth.teacherPanel;
  const welcomeCopy = siteContent.auth.welcome;
  const errs = siteContent.auth.errors;

  const assignedClasses = profile.classes;
  const [selectedClass, setSelectedClass] = useState<string>(
    assignedClasses[0] ?? ''
  );
  const [selectedSection, setSelectedSection] = useState<string>(
    siteContent.auth.sectionOptions[0]?.value ?? ''
  );
  const [activeTab, setActiveTab] = useState<TeacherTab>('attendance');
  const [loggingOut, setLoggingOut] = useState(false);

  // Roster state
  const [students, setStudents] = useState<StudentRosterEntry[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState<string | null>(null);

  // Attendance state
  const [attendanceDate, setAttendanceDate] = useState(getTodayIsoDate());
  const [attendanceMap, setAttendanceMap] = useState<
    Record<string, AttendanceStatus>
  >({});
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceSaving, setAttendanceSaving] = useState(false);
  const [attendanceSaved, setAttendanceSaved] = useState(false);
  const [attendanceError, setAttendanceError] = useState<string | null>(null);

  // Results state
  const [examName, setExamName] = useState<string>(
    siteContent.auth.examOptions[0]?.value ?? 'Half-yearly'
  );
  const [resultSubject, setResultSubject] = useState('');
  const [defaultFullMarks, setDefaultFullMarks] = useState('100');
  const [resultsMap, setResultsMap] = useState<Record<string, ResultDraft>>({});
  const [resultsLoading, setResultsLoading] = useState(false);
  const [resultsSaving, setResultsSaving] = useState(false);
  const [resultsSaved, setResultsSaved] = useState(false);
  const [resultsError, setResultsError] = useState<string | null>(null);

  // Teacher Notes state
  const [noteStudentKey, setNoteStudentKey] = useState('');
  const [noteCategory, setNoteCategory] = useState('');
  const [noteDate, setNoteDate] = useState(getTodayIsoDate());
  const [noteText, setNoteText] = useState('');
  const [studentNotes, setStudentNotes] = useState<TeacherNoteRecord[]>([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);

  // Homework state
  const [hwSubject, setHwSubject] = useState('');
  const [hwText, setHwText] = useState('');
  const [hwDueDate, setHwDueDate] = useState(getTodayIsoDate());
  const [homeworkList, setHomeworkList] = useState<HomeworkRecord[]>([]);
  const [hwLoading, setHwLoading] = useState(false);
  const [hwSaving, setHwSaving] = useState(false);
  const [hwSaved, setHwSaved] = useState(false);
  const [hwError, setHwError] = useState<string | null>(null);

  // Keep selectedClass valid if profile.classes changes
  useEffect(() => {
    if (assignedClasses.length > 0 && !assignedClasses.includes(selectedClass)) {
      setSelectedClass(assignedClasses[0]);
    }
  }, [assignedClasses, selectedClass]);

  // Load students when Class + Section changes
  useEffect(() => {
    let active = true;
    if (!selectedClass || !selectedSection) {
      setStudents([]);
      return undefined;
    }

    const run = async () => {
      setStudentsLoading(true);
      setStudentsError(null);
      setAttendanceSaved(false);
      setResultsSaved(false);
      setNoteSaved(false);
      setHwSaved(false);
      try {
        const list = await fetchStudentsByClassSection(
          selectedClass,
          selectedSection
        );
        if (!active) return;
        setStudents(list);
        setNoteStudentKey((prev) =>
          list.some((s) => s.studentKey === prev)
            ? prev
            : (list[0]?.studentKey ?? '')
        );
      } catch (error) {
        if (!active) return;
        setStudentsError(mapAuthError(error, lang));
        setStudents([]);
      } finally {
        if (active) setStudentsLoading(false);
      }
    };

    void run();
    return () => {
      active = false;
    };
  }, [selectedClass, selectedSection, lang]);

  // Load attendance when students or date changes
  useEffect(() => {
    let active = true;
    if (students.length === 0 || !attendanceDate || !selectedClass) {
      setAttendanceMap({});
      return undefined;
    }

    const run = async () => {
      setAttendanceLoading(true);
      setAttendanceError(null);
      try {
        const savedMap = await fetchAttendanceForClassDate(
          students,
          selectedClass,
          attendanceDate
        );
        if (!active) return;
        const next: Record<string, AttendanceStatus> = {};
        for (const s of students) {
          next[s.studentKey] = savedMap[s.studentKey] ?? 'present';
        }
        setAttendanceMap(next);
      } catch (error) {
        if (!active) return;
        setAttendanceError(mapAuthError(error, lang));
      } finally {
        if (active) setAttendanceLoading(false);
      }
    };

    void run();
    return () => {
      active = false;
    };
  }, [students, selectedClass, attendanceDate, lang]);

  // Load existing results when exam/subject/students change
  const loadExistingResults = useCallback(async () => {
    if (students.length === 0 || !selectedClass) {
      setResultsMap({});
      return;
    }
    const baseFull = defaultFullMarks.trim() || '100';
    if (!resultSubject.trim()) {
      const blank: Record<string, ResultDraft> = {};
      for (const s of students) {
        blank[s.studentKey] = { marks: '', fullMarks: baseFull };
      }
      setResultsMap(blank);
      return;
    }

    setResultsLoading(true);
    setResultsError(null);
    try {
      const existing = await fetchResultsForClassExamSubject(
        students,
        selectedClass,
        examName,
        resultSubject
      );
      const next: Record<string, ResultDraft> = {};
      for (const s of students) {
        next[s.studentKey] = existing[s.studentKey] ?? {
          marks: '',
          fullMarks: baseFull,
        };
      }
      setResultsMap(next);
    } catch (error) {
      setResultsError(mapAuthError(error, lang));
    } finally {
      setResultsLoading(false);
    }
  }, [students, selectedClass, examName, resultSubject, defaultFullMarks, lang]);

  useEffect(() => {
    if (activeTab === 'results') {
      void loadExistingResults();
    }
  }, [activeTab, loadExistingResults]);

  // Load notes for selected student
  const loadNotes = useCallback(async () => {
    if (!noteStudentKey || !selectedClass) {
      setStudentNotes([]);
      return;
    }
    setNotesLoading(true);
    setNoteError(null);
    try {
      const list = await fetchStudentNotes(noteStudentKey, selectedClass);
      setStudentNotes(list);
    } catch (error) {
      setNoteError(mapAuthError(error, lang));
    } finally {
      setNotesLoading(false);
    }
  }, [noteStudentKey, selectedClass, lang]);

  useEffect(() => {
    if (activeTab === 'notes') {
      void loadNotes();
    }
  }, [activeTab, loadNotes]);

  // Load homework for selected Class + Section
  const loadHomework = useCallback(async () => {
    const sample = students[0];
    if (!sample || !selectedClass || !selectedSection) {
      setHomeworkList([]);
      return;
    }
    setHwLoading(true);
    setHwError(null);
    try {
      const list = await fetchClassHomework(
        sample.studentKey,
        selectedClass,
        selectedSection
      );
      setHomeworkList(list);
    } catch (error) {
      setHwError(mapAuthError(error, lang));
    } finally {
      setHwLoading(false);
    }
  }, [students, selectedClass, selectedSection, lang]);

  useEffect(() => {
    if (activeTab === 'homework') {
      void loadHomework();
    }
  }, [activeTab, loadHomework]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutUser();
      onLoggedOut();
    } finally {
      setLoggingOut(false);
    }
  };

  const getClassLabel = (value: string) =>
    siteContent.auth.classOptions.find((o) => o.value === value)?.label[lang] ??
    value;

  const getSectionLabel = (value: string) =>
    siteContent.auth.sectionOptions.find((o) => o.value === value)?.label[lang] ??
    value;

  const getCategoryLabel = (value: string) =>
    siteContent.auth.noteCategoryOptions.find((o) => o.value === value)?.label[
      lang
    ] ?? value;

  // Attendance handlers
  const handleMarkAllPresent = () => {
    setAttendanceSaved(false);
    const next: Record<string, AttendanceStatus> = {};
    for (const s of students) {
      next[s.studentKey] = 'present';
    }
    setAttendanceMap(next);
  };

  const handleSaveAttendance = async () => {
    if (students.length === 0 || !attendanceDate) return;
    setAttendanceError(null);
    setAttendanceSaved(false);
    setAttendanceSaving(true);
    try {
      await saveAttendanceBatch({
        students,
        statuses: attendanceMap,
        studentClass: selectedClass,
        studentSection: selectedSection,
        date: attendanceDate,
        teacherUid: uid,
        teacherName: profile.name,
      });
      setAttendanceSaved(true);
    } catch (error) {
      setAttendanceError(mapAuthError(error, lang));
    } finally {
      setAttendanceSaving(false);
    }
  };

  // Results handlers
  const handleApplyDefaultFullMarks = (newVal: string) => {
    setDefaultFullMarks(newVal);
    setResultsSaved(false);
    setResultsMap((prev) => {
      const next: Record<string, ResultDraft> = {};
      for (const s of students) {
        const cur = prev[s.studentKey] ?? { marks: '', fullMarks: newVal };
        next[s.studentKey] = {
          marks: cur.marks,
          fullMarks: cur.marks === '' ? newVal : cur.fullMarks,
        };
      }
      return next;
    });
  };

  const handleSaveResults = async (e: FormEvent) => {
    e.preventDefault();
    setResultsError(null);
    setResultsSaved(false);

    if (!examName || !resultSubject.trim()) {
      setResultsError(errs.required[lang]);
      return;
    }

    const entries: Array<{
      studentKey: string;
      marks: number;
      fullMarks: number;
      grade: string;
    }> = [];

    for (const s of students) {
      const draft = resultsMap[s.studentKey];
      if (!draft || draft.marks.trim() === '') continue;

      const marksNum = Number(draft.marks);
      const fullMarksNum = Number(draft.fullMarks);
      if (
        !Number.isFinite(marksNum) ||
        !Number.isFinite(fullMarksNum) ||
        fullMarksNum <= 0 ||
        fullMarksNum > 10000 ||
        marksNum < 0 ||
        marksNum > fullMarksNum
      ) {
        setResultsError(copy.invalidMarksError[lang]);
        return;
      }

      entries.push({
        studentKey: s.studentKey,
        marks: marksNum,
        fullMarks: fullMarksNum,
        grade: calculateGrade(marksNum, fullMarksNum),
      });
    }

    if (entries.length === 0) {
      setResultsError(errs.required[lang]);
      return;
    }

    setResultsSaving(true);
    try {
      await saveResultsBatch({
        entries,
        studentClass: selectedClass,
        studentSection: selectedSection,
        examName,
        subject: resultSubject,
        teacherUid: uid,
        teacherName: profile.name,
      });
      setResultsSaved(true);
    } catch (error) {
      setResultsError(mapAuthError(error, lang));
    } finally {
      setResultsSaving(false);
    }
  };

  // Note handler
  const handleSaveNote = async (e: FormEvent) => {
    e.preventDefault();
    setNoteError(null);
    setNoteSaved(false);

    if (!noteStudentKey || !noteDate || !noteText.trim()) {
      setNoteError(errs.required[lang]);
      return;
    }

    setNoteSaving(true);
    try {
      await saveTeacherNote({
        studentKey: noteStudentKey,
        studentClass: selectedClass,
        studentSection: selectedSection,
        text: noteText,
        date: noteDate,
        category: noteCategory,
        teacherUid: uid,
        teacherName: profile.name,
      });
      setNoteText('');
      setNoteSaved(true);
      await loadNotes();
    } catch (error) {
      setNoteError(mapAuthError(error, lang));
    } finally {
      setNoteSaving(false);
    }
  };

  // Homework handler
  const handleSaveHomework = async (e: FormEvent) => {
    e.preventDefault();
    setHwError(null);
    setHwSaved(false);

    if (students.length === 0) return;
    if (!hwSubject.trim() || !hwText.trim() || !hwDueDate) {
      setHwError(errs.required[lang]);
      return;
    }

    setHwSaving(true);
    try {
      await saveClassHomework({
        students,
        studentClass: selectedClass,
        studentSection: selectedSection,
        subject: hwSubject,
        text: hwText,
        dueDate: hwDueDate,
        teacherUid: uid,
        teacherName: profile.name,
      });
      setHwSubject('');
      setHwText('');
      setHwSaved(true);
      await loadHomework();
    } catch (error) {
      setHwError(mapAuthError(error, lang));
    } finally {
      setHwSaving(false);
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
            <button
              type="button"
              onClick={onOpenAccount}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-full border border-white/15 bg-white/5 text-zinc-200 hover:border-white/35 hover:text-white transition-colors cursor-pointer"
            >
              <UserCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{welcomeCopy.portalButtonLabel[lang]}</span>
            </button>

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
          {/* Heading */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#D4F53C] tracking-wide">
                {profile.name} · {profile.designation}
              </p>
              <h1 className="mt-1.5 text-2xl sm:text-4xl font-light tracking-[-0.03em] text-white">
                {copy.title[lang]}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-zinc-400">
                {copy.subtitle[lang]}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenAccount}
                className="sm:hidden px-4 py-2 rounded-full border border-white/20 text-xs font-medium text-zinc-200 hover:border-white hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <UserCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{welcomeCopy.portalButtonLabel[lang]}</span>
              </button>
              <button
                type="button"
                onClick={onBackToSite}
                className="px-4 py-2 rounded-full border border-white/20 text-xs font-medium text-zinc-200 hover:border-white hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{welcomeCopy.backToSite[lang]}</span>
              </button>
            </div>
          </div>

          {/* Class & Section Selector */}
          {assignedClasses.length === 0 ? (
            <div className="rounded-2xl border border-amber-400/35 bg-amber-400/10 p-5 text-xs sm:text-sm text-amber-200">
              {copy.noClassesAssigned[lang]}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end">
                <div>
                  <label
                    htmlFor="teacher-class-select"
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    {copy.selectClassLabel[lang]}
                  </label>
                  <select
                    id="teacher-class-select"
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                  >
                    {assignedClasses.map((cls) => (
                      <option key={cls} value={cls}>
                        {getClassLabel(cls)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="teacher-section-select"
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    {copy.selectSectionLabel[lang]}
                  </label>
                  <select
                    id="teacher-section-select"
                    value={selectedSection}
                    onChange={(e) => setSelectedSection(e.target.value)}
                    className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                  >
                    {siteContent.auth.sectionOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-2.5">
                  <span className="text-xs text-zinc-400 inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#D4F53C]" aria-hidden="true" />
                    <span>{copy.studentsCountLabel[lang]}</span>
                  </span>
                  <span className="text-sm font-semibold text-white tabular-nums">
                    {studentsLoading ? '…' : students.length}
                  </span>
                </div>
              </div>

              {studentsError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
                >
                  {studentsError}
                </div>
              )}
            </div>
          )}

          {/* Action Sub-Tabs */}
          {assignedClasses.length > 0 && (
            <>
              <div
                role="tablist"
                className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-4"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'attendance'}
                  onClick={() => setActiveTab('attendance')}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
                    activeTab === 'attendance'
                      ? 'bg-[#D4F53C] text-[#0B0B0C]'
                      : 'bg-white/5 text-zinc-300 border border-white/10 hover:text-white'
                  }`}
                >
                  <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.attendanceTab[lang]}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'results'}
                  onClick={() => setActiveTab('results')}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
                    activeTab === 'results'
                      ? 'bg-[#D4F53C] text-[#0B0B0C]'
                      : 'bg-white/5 text-zinc-300 border border-white/10 hover:text-white'
                  }`}
                >
                  <ClipboardList className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.resultsTab[lang]}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'notes'}
                  onClick={() => setActiveTab('notes')}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
                    activeTab === 'notes'
                      ? 'bg-[#D4F53C] text-[#0B0B0C]'
                      : 'bg-white/5 text-zinc-300 border border-white/10 hover:text-white'
                  }`}
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.notesTab[lang]}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'homework'}
                  onClick={() => setActiveTab('homework')}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
                    activeTab === 'homework'
                      ? 'bg-[#D4F53C] text-[#0B0B0C]'
                      : 'bg-white/5 text-zinc-300 border border-white/10 hover:text-white'
                  }`}
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.homeworkTab[lang]}</span>
                </button>
              </div>

              {studentsLoading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-sm text-zinc-400">
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>{copy.loadingStudents[lang]}</span>
                </div>
              ) : students.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-center text-xs sm:text-sm text-zinc-400">
                  {copy.noStudentsInSection[lang]} (
                  {getClassLabel(selectedClass)} ·{' '}
                  {getSectionLabel(selectedSection)})
                </div>
              ) : (
                <>
                  {/* TAB 1: ATTENDANCE */}
                  {activeTab === 'attendance' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                          <label
                            htmlFor="attendance-date"
                            className="block text-xs font-medium text-zinc-300 mb-1.5"
                          >
                            {copy.dateLabel[lang]}
                          </label>
                          <input
                            id="attendance-date"
                            type="date"
                            value={attendanceDate}
                            onChange={(e) => {
                              setAttendanceDate(e.target.value);
                              setAttendanceSaved(false);
                            }}
                            className="rounded-xl bg-white/5 border border-white/15 px-4 py-2 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleMarkAllPresent}
                          className="px-4 py-2 rounded-full border border-[#D4F53C]/60 text-xs font-medium text-[#D4F53C] hover:bg-[#D4F53C]/10 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{copy.markAllPresent[lang]}</span>
                        </button>
                      </div>

                      {attendanceError && (
                        <div
                          role="alert"
                          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
                        >
                          {attendanceError}
                        </div>
                      )}

                      {attendanceSaved && (
                        <div
                          role="status"
                          className="rounded-xl border border-[#D4F53C]/40 bg-[#D4F53C]/10 px-4 py-3 text-xs sm:text-sm text-[#D4F53C] flex items-center gap-2"
                        >
                          <CheckCircle2
                            className="w-4 h-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{copy.savedMessage[lang]}</span>
                        </div>
                      )}

                      {attendanceLoading ? (
                        <div className="py-8 flex items-center justify-center gap-2 text-sm text-zinc-400">
                          <Loader2
                            className="w-4 h-4 animate-spin"
                            aria-hidden="true"
                          />
                          <span>{copy.loadingStudents[lang]}</span>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {students.map((student) => {
                            const status =
                              attendanceMap[student.studentKey] ?? 'present';
                            return (
                              <div
                                key={student.studentKey}
                                className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                              >
                                <div>
                                  <p className="text-sm sm:text-base font-medium text-white">
                                    {student.name}
                                  </p>
                                  <p className="text-xs text-zinc-400 tabular-nums">
                                    {welcomeCopy.rollLabel[lang]}: {student.roll}{' '}
                                    · {welcomeCopy.studentIdLabel[lang]}:{' '}
                                    {student.studentId}
                                  </p>
                                </div>

                                <div className="inline-flex items-center gap-1.5">
                                  {(
                                    [
                                      {
                                        key: 'present' as const,
                                        label: copy.presentLabel[lang],
                                        activeClass:
                                          'bg-[#D4F53C] text-[#0B0B0C] border-[#D4F53C]',
                                      },
                                      {
                                        key: 'absent' as const,
                                        label: copy.absentLabel[lang],
                                        activeClass:
                                          'bg-rose-500/20 text-rose-200 border-rose-400',
                                      },
                                      {
                                        key: 'late' as const,
                                        label: copy.lateLabel[lang],
                                        activeClass:
                                          'bg-amber-400/20 text-amber-200 border-amber-400',
                                      },
                                    ] as const
                                  ).map((btn) => (
                                    <button
                                      key={btn.key}
                                      type="button"
                                      aria-pressed={status === btn.key}
                                      onClick={() => {
                                        setAttendanceSaved(false);
                                        setAttendanceMap((prev) => ({
                                          ...prev,
                                          [student.studentKey]: btn.key,
                                        }));
                                      }}
                                      className={`px-3.5 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                                        status === btn.key
                                          ? btn.activeClass
                                          : 'bg-white/5 text-zinc-300 border-white/15 hover:border-white/35'
                                      }`}
                                    >
                                      {btn.label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div className="pt-2">
                        <button
                          type="button"
                          disabled={attendanceSaving || attendanceLoading}
                          onClick={handleSaveAttendance}
                          className="px-6 py-3 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-xs sm:text-sm font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                        >
                          {attendanceSaving && (
                            <Loader2
                              className="w-4 h-4 animate-spin"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {attendanceSaving
                              ? copy.savingButton[lang]
                              : copy.saveAttendance[lang]}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: RESULTS */}
                  {activeTab === 'results' && (
                    <form onSubmit={handleSaveResults} noValidate className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                        <div>
                          <label
                            htmlFor="result-exam-select"
                            className="block text-xs font-medium text-zinc-300 mb-1.5"
                          >
                            {copy.examLabel[lang]}
                          </label>
                          <select
                            id="result-exam-select"
                            value={examName}
                            onChange={(e) => {
                              setExamName(e.target.value);
                              setResultsSaved(false);
                            }}
                            className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                          >
                            {siteContent.auth.examOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label[lang]}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="result-subject-input"
                            className="block text-xs font-medium text-zinc-300 mb-1.5"
                          >
                            {copy.subjectLabel[lang]}
                          </label>
                          <input
                            id="result-subject-input"
                            type="text"
                            maxLength={80}
                            value={resultSubject}
                            onChange={(e) => {
                              setResultSubject(e.target.value);
                              setResultsSaved(false);
                            }}
                            placeholder={copy.subjectPlaceholder[lang]}
                            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="result-default-full"
                            className="block text-xs font-medium text-zinc-300 mb-1.5"
                          >
                            {copy.defaultFullMarksLabel[lang]}
                          </label>
                          <input
                            id="result-default-full"
                            type="number"
                            min={1}
                            max={10000}
                            value={defaultFullMarks}
                            onChange={(e) =>
                              handleApplyDefaultFullMarks(e.target.value)
                            }
                            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white tabular-nums focus:border-[#D4F53C] focus:outline-none"
                          />
                        </div>
                      </div>

                      {resultsError && (
                        <div
                          role="alert"
                          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
                        >
                          {resultsError}
                        </div>
                      )}

                      {resultsSaved && (
                        <div
                          role="status"
                          className="rounded-xl border border-[#D4F53C]/40 bg-[#D4F53C]/10 px-4 py-3 text-xs sm:text-sm text-[#D4F53C] flex items-center gap-2"
                        >
                          <CheckCircle2
                            className="w-4 h-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{copy.savedMessage[lang]}</span>
                        </div>
                      )}

                      {resultsLoading ? (
                        <div className="py-8 flex items-center justify-center gap-2 text-sm text-zinc-400">
                          <Loader2
                            className="w-4 h-4 animate-spin"
                            aria-hidden="true"
                          />
                          <span>{copy.loadingStudents[lang]}</span>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {students.map((student) => {
                            const draft = resultsMap[student.studentKey] ?? {
                              marks: '',
                              fullMarks: defaultFullMarks,
                            };
                            const marksVal = Number(draft.marks);
                            const fullVal = Number(draft.fullMarks);
                            const computedGrade =
                              draft.marks.trim() !== '' &&
                              Number.isFinite(marksVal) &&
                              Number.isFinite(fullVal) &&
                              fullVal > 0 &&
                              marksVal >= 0 &&
                              marksVal <= fullVal
                                ? calculateGrade(marksVal, fullVal)
                                : '—';

                            return (
                              <div
                                key={student.studentKey}
                                className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
                              >
                                <div className="md:col-span-5">
                                  <p className="text-sm sm:text-base font-medium text-white">
                                    {student.name}
                                  </p>
                                  <p className="text-xs text-zinc-400 tabular-nums">
                                    {welcomeCopy.rollLabel[lang]}: {student.roll}{' '}
                                    · {welcomeCopy.studentIdLabel[lang]}:{' '}
                                    {student.studentId}
                                  </p>
                                </div>

                                <div className="md:col-span-3">
                                  <label
                                    htmlFor={`marks-${student.studentKey}`}
                                    className="block text-[11px] text-zinc-400 mb-1"
                                  >
                                    {copy.marksLabel[lang]}
                                  </label>
                                  <input
                                    id={`marks-${student.studentKey}`}
                                    type="number"
                                    min={0}
                                    step="0.5"
                                    value={draft.marks}
                                    onChange={(e) => {
                                      setResultsSaved(false);
                                      setResultsMap((prev) => ({
                                        ...prev,
                                        [student.studentKey]: {
                                          ...draft,
                                          marks: e.target.value,
                                        },
                                      }));
                                    }}
                                    placeholder="0"
                                    className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-sm text-white tabular-nums focus:border-[#D4F53C] focus:outline-none"
                                  />
                                </div>

                                <div className="md:col-span-2">
                                  <label
                                    htmlFor={`full-${student.studentKey}`}
                                    className="block text-[11px] text-zinc-400 mb-1"
                                  >
                                    {copy.fullMarksLabel[lang]}
                                  </label>
                                  <input
                                    id={`full-${student.studentKey}`}
                                    type="number"
                                    min={1}
                                    step="1"
                                    value={draft.fullMarks}
                                    onChange={(e) => {
                                      setResultsSaved(false);
                                      setResultsMap((prev) => ({
                                        ...prev,
                                        [student.studentKey]: {
                                          ...draft,
                                          fullMarks: e.target.value,
                                        },
                                      }));
                                    }}
                                    className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-sm text-white tabular-nums focus:border-[#D4F53C] focus:outline-none"
                                  />
                                </div>

                                <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-2">
                                  <span className="md:hidden text-xs text-zinc-400">
                                    {copy.gradeLabel[lang]}
                                  </span>
                                  <span
                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border tabular-nums ${
                                      computedGrade === 'F'
                                        ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                                        : computedGrade !== '—'
                                          ? 'bg-[#D4F53C]/15 text-[#D4F53C] border-[#D4F53C]/40'
                                          : 'bg-white/5 text-zinc-400 border-white/15'
                                    }`}
                                  >
                                    {computedGrade}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={resultsSaving || resultsLoading}
                          className="px-6 py-3 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-xs sm:text-sm font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                        >
                          {resultsSaving && (
                            <Loader2
                              className="w-4 h-4 animate-spin"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {resultsSaving
                              ? copy.savingButton[lang]
                              : copy.saveResults[lang]}
                          </span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* TAB 3: TEACHER NOTES */}
                  {activeTab === 'notes' && (
                    <div className="space-y-6">
                      <form
                        onSubmit={handleSaveNote}
                        noValidate
                        className="rounded-2xl border border-white/15 bg-white/[0.03] p-5 space-y-4"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                          <div>
                            <label
                              htmlFor="note-student-select"
                              className="block text-xs font-medium text-zinc-300 mb-1.5"
                            >
                              {copy.selectStudentLabel[lang]}
                            </label>
                            <select
                              id="note-student-select"
                              value={noteStudentKey}
                              onChange={(e) => {
                                setNoteStudentKey(e.target.value);
                                setNoteSaved(false);
                              }}
                              className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                            >
                              {students.map((s) => (
                                <option key={s.studentKey} value={s.studentKey}>
                                  {s.roll} — {s.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor="note-category-select"
                              className="block text-xs font-medium text-zinc-300 mb-1.5"
                            >
                              {copy.noteCategoryLabel[lang]}
                            </label>
                            <select
                              id="note-category-select"
                              value={noteCategory}
                              onChange={(e) => {
                                setNoteCategory(e.target.value);
                                setNoteSaved(false);
                              }}
                              className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                            >
                              <option value="">—</option>
                              {siteContent.auth.noteCategoryOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label[lang]}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor="note-date-input"
                              className="block text-xs font-medium text-zinc-300 mb-1.5"
                            >
                              {copy.dateLabel[lang]}
                            </label>
                            <input
                              id="note-date-input"
                              type="date"
                              value={noteDate}
                              onChange={(e) => {
                                setNoteDate(e.target.value);
                                setNoteSaved(false);
                              }}
                              className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="note-text-input"
                            className="block text-xs font-medium text-zinc-300 mb-1.5"
                          >
                            {copy.noteTextLabel[lang]}
                          </label>
                          <textarea
                            id="note-text-input"
                            rows={3}
                            maxLength={1500}
                            value={noteText}
                            onChange={(e) => {
                              setNoteText(e.target.value);
                              setNoteSaved(false);
                            }}
                            placeholder={copy.noteTextPlaceholder[lang]}
                            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
                          />
                        </div>

                        {noteError && (
                          <div
                            role="alert"
                            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
                          >
                            {noteError}
                          </div>
                        )}

                        {noteSaved && (
                          <div
                            role="status"
                            className="rounded-xl border border-[#D4F53C]/40 bg-[#D4F53C]/10 px-4 py-3 text-xs sm:text-sm text-[#D4F53C] flex items-center gap-2"
                          >
                            <CheckCircle2
                              className="w-4 h-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{copy.savedMessage[lang]}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={noteSaving}
                          className="px-6 py-2.5 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-xs sm:text-sm font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                        >
                          {noteSaving && (
                            <Loader2
                              className="w-4 h-4 animate-spin"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {noteSaving
                              ? copy.savingButton[lang]
                              : copy.saveNote[lang]}
                          </span>
                        </button>
                      </form>

                      <div className="space-y-3">
                        <h2 className="text-sm font-medium text-zinc-200">
                          {copy.recentNotesHeading[lang]}
                        </h2>
                        {notesLoading ? (
                          <div className="py-6 flex items-center justify-center gap-2 text-sm text-zinc-400">
                            <Loader2
                              className="w-4 h-4 animate-spin"
                              aria-hidden="true"
                            />
                            <span>{copy.loadingStudents[lang]}</span>
                          </div>
                        ) : studentNotes.length === 0 ? (
                          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-xs sm:text-sm text-zinc-400">
                            {copy.noNotesYet[lang]}
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            {studentNotes.map((note) => (
                              <div
                                key={note.id}
                                className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 space-y-1.5"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[#D4F53C] tabular-nums">
                                      {note.date}
                                    </span>
                                    {note.category && (
                                      <span className="px-2 py-0.5 rounded-full border border-white/15 bg-white/5 text-zinc-200 text-[11px]">
                                        {getCategoryLabel(note.category)}
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-zinc-500">
                                    {note.teacherName}
                                  </span>
                                </div>
                                <p className="text-xs sm:text-sm text-zinc-200 whitespace-pre-line">
                                  {note.text}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 4: HOMEWORK */}
                  {activeTab === 'homework' && (
                    <div className="space-y-6">
                      <form
                        onSubmit={handleSaveHomework}
                        noValidate
                        className="rounded-2xl border border-white/15 bg-white/[0.03] p-5 space-y-4"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                          <div className="sm:col-span-2">
                            <label
                              htmlFor="hw-subject-input"
                              className="block text-xs font-medium text-zinc-300 mb-1.5"
                            >
                              {copy.homeworkSubjectLabel[lang]}
                            </label>
                            <input
                              id="hw-subject-input"
                              type="text"
                              maxLength={80}
                              value={hwSubject}
                              onChange={(e) => {
                                setHwSubject(e.target.value);
                                setHwSaved(false);
                              }}
                              placeholder={copy.subjectPlaceholder[lang]}
                              className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="hw-due-date"
                              className="block text-xs font-medium text-zinc-300 mb-1.5"
                            >
                              {copy.dueDateLabel[lang]}
                            </label>
                            <input
                              id="hw-due-date"
                              type="date"
                              value={hwDueDate}
                              onChange={(e) => {
                                setHwDueDate(e.target.value);
                                setHwSaved(false);
                              }}
                              className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="hw-text-input"
                            className="block text-xs font-medium text-zinc-300 mb-1.5"
                          >
                            {copy.homeworkTextLabel[lang]}
                          </label>
                          <textarea
                            id="hw-text-input"
                            rows={3}
                            maxLength={1500}
                            value={hwText}
                            onChange={(e) => {
                              setHwText(e.target.value);
                              setHwSaved(false);
                            }}
                            placeholder={copy.homeworkTextPlaceholder[lang]}
                            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
                          />
                        </div>

                        {hwError && (
                          <div
                            role="alert"
                            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
                          >
                            {hwError}
                          </div>
                        )}

                        {hwSaved && (
                          <div
                            role="status"
                            className="rounded-xl border border-[#D4F53C]/40 bg-[#D4F53C]/10 px-4 py-3 text-xs sm:text-sm text-[#D4F53C] flex items-center gap-2"
                          >
                            <CheckCircle2
                              className="w-4 h-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{copy.savedMessage[lang]}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={hwSaving}
                          className="px-6 py-2.5 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-xs sm:text-sm font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                        >
                          {hwSaving && (
                            <Loader2
                              className="w-4 h-4 animate-spin"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {hwSaving
                              ? copy.savingButton[lang]
                              : copy.postHomework[lang]}
                          </span>
                        </button>
                      </form>

                      <div className="space-y-3">
                        <h2 className="text-sm font-medium text-zinc-200">
                          {copy.recentHomeworkHeading[lang]}
                        </h2>
                        {hwLoading ? (
                          <div className="py-6 flex items-center justify-center gap-2 text-sm text-zinc-400">
                            <Loader2
                              className="w-4 h-4 animate-spin"
                              aria-hidden="true"
                            />
                            <span>{copy.loadingStudents[lang]}</span>
                          </div>
                        ) : homeworkList.length === 0 ? (
                          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-xs sm:text-sm text-zinc-400">
                            {copy.noHomeworkYet[lang]}
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            {homeworkList.map((item) => (
                              <div
                                key={item.id}
                                className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 space-y-1.5"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                  <span className="font-medium text-white">
                                    {item.subject}
                                  </span>
                                  <span className="text-[#D4F53C] tabular-nums">
                                    {copy.dueDateLabel[lang]}: {item.dueDate}
                                  </span>
                                </div>
                                <p className="text-xs sm:text-sm text-zinc-300 whitespace-pre-line">
                                  {item.text}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
