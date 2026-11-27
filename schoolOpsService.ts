import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { siteContent } from '../content';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  AdminTeacherItem,
  AttendanceRecord,
  AttendanceStatus,
  HomeworkRecord,
  LinkRequestRecord,
  ResultRecord,
  SchoolNoticeRecord,
  StudentRosterEntry,
  TeacherNoteRecord,
} from '../types';
import { toEpochMs } from './linkRequestService';

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateGrade(marks: number, fullMarks: number): string {
  if (!Number.isFinite(marks) || !Number.isFinite(fullMarks) || fullMarks <= 0) {
    return '-';
  }
  const pct = (marks / fullMarks) * 100;
  const sorted = [...siteContent.auth.gradingTable].sort(
    (a, b) => b.minPercentage - a.minPercentage
  );
  for (const rule of sorted) {
    if (pct >= rule.minPercentage) {
      return rule.grade;
    }
  }
  return sorted[sorted.length - 1]?.grade ?? 'F';
}

function stableAsciiId(prefix: string, rawKey: string): string {
  const asciiPart = rawKey
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  let hash = 2166136261;
  for (let i = 0; i < rawKey.length; i += 1) {
    hash ^= rawKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hexHash = (hash >>> 0).toString(36);
  return asciiPart ? `${prefix}_${asciiPart}_${hexHash}` : `${prefix}_${hexHash}`;
}

export function buildResultDocId(examName: string, subject: string): string {
  return stableAsciiId(
    'res',
    `${examName.trim().toLowerCase()}::${subject.trim().toLowerCase()}`
  );
}

// ---------------------------------------------------------------------------
// Admin Operations
// ---------------------------------------------------------------------------

export async function fetchAllTeachersForAdmin(): Promise<AdminTeacherItem[]> {
  try {
    const q = query(collection(db, 'users'), where('role', '==', 'teacher'));
    const snap = await getDocs(q);
    const items: AdminTeacherItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        name: String(data.name ?? ''),
        email: String(data.email ?? ''),
        phone: String(data.phone ?? ''),
        designation: String(data.designation ?? ''),
        subjects: String(data.subjects ?? ''),
        classes: Array.isArray(data.classes)
          ? data.classes.map((c) => String(c))
          : [],
        employeeId: String(data.employeeId ?? ''),
        approved: data.approved === true,
        createdAt: data.createdAt,
      };
    });

    return items.sort((a, b) => {
      if (a.approved !== b.approved) return a.approved ? 1 : -1;
      const aMs = toEpochMs(a.createdAt) ?? 0;
      const bMs = toEpochMs(b.createdAt) ?? 0;
      return bMs - aMs;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function setTeacherApproval(
  teacherUid: string,
  approved: boolean
): Promise<void> {
  const path = `users/${teacherUid}`;
  try {
    await updateDoc(doc(db, 'users', teacherUid), { approved });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeAllLinkRequestsForAdmin(
  onData: (requests: LinkRequestRecord[]) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'linkRequests'),
    (snap) => {
      const items: LinkRequestRecord[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<LinkRequestRecord, 'id'>),
      }));
      items.sort((a, b) => {
        const aMs = toEpochMs(a.createdAt) ?? Date.now();
        const bMs = toEpochMs(b.createdAt) ?? Date.now();
        return bMs - aMs;
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, 'linkRequests');
      }
    }
  );
}

export async function adminOverrideLinkRequest(
  req: LinkRequestRecord,
  decision: 'approved' | 'rejected'
): Promise<void> {
  const path = `linkRequests/${req.id}`;
  const grantId = `${req.guardianUid}__${req.studentKey}`;
  const batch = writeBatch(db);

  batch.update(doc(db, 'linkRequests', req.id), {
    status: decision,
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'guardianLinks', grantId), {
    guardianUid: req.guardianUid,
    studentKey: req.studentKey,
    requestId: req.id,
    active: decision === 'approved',
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------------------------
// Notices (Admin writes, all authenticated users read)
// ---------------------------------------------------------------------------

export function subscribeNotices(
  onData: (notices: SchoolNoticeRecord[]) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'notices'),
    (snap) => {
      const items: SchoolNoticeRecord[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SchoolNoticeRecord, 'id'>),
      }));
      items.sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        const aMs = toEpochMs(a.createdAt) ?? 0;
        const bMs = toEpochMs(b.createdAt) ?? 0;
        return bMs - aMs;
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, 'notices');
      }
    }
  );
}

export async function createNotice(input: {
  title: string;
  text: string;
  date: string;
  authorUid: string;
}): Promise<void> {
  try {
    await addDoc(collection(db, 'notices'), {
      title: input.title.trim().slice(0, 160),
      text: input.text.trim().slice(0, 3000),
      date: input.date.trim(),
      authorUid: input.authorUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'notices');
  }
}

export async function deleteNotice(noticeId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'notices', noticeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `notices/${noticeId}`);
  }
}

// ---------------------------------------------------------------------------
// Teacher Panel Operations
// ---------------------------------------------------------------------------

export async function fetchStudentsByClassSection(
  studentClass: string,
  section: string
): Promise<StudentRosterEntry[]> {
  try {
    const q = query(
      collection(db, 'studentRoster'),
      where('class', '==', studentClass)
    );
    const snap = await getDocs(q);
    const items: StudentRosterEntry[] = snap.docs
      .map((d) => d.data() as StudentRosterEntry)
      .filter((entry) => entry.section === section);

    return items.sort((a, b) =>
      a.roll.localeCompare(b.roll, undefined, { numeric: true, sensitivity: 'base' })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'studentRoster');
  }
}

export async function fetchAttendanceForClassDate(
  students: StudentRosterEntry[],
  studentClass: string,
  date: string
): Promise<Record<string, AttendanceStatus>> {
  const resultMap: Record<string, AttendanceStatus> = {};
  if (students.length === 0) return resultMap;

  try {
    await Promise.all(
      students.map(async (student) => {
        const q = query(
          collection(db, 'studentRecords', student.studentKey, 'attendance'),
          where('studentClass', '==', studentClass)
        );
        const snap = await getDocs(q);
        for (const docSnap of snap.docs) {
          const data = docSnap.data() as AttendanceRecord;
          if (data.date === date) {
            resultMap[student.studentKey] = data.status;
            break;
          }
        }
      })
    );
    return resultMap;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'studentRecords/attendance');
  }
}

export async function saveAttendanceBatch(input: {
  students: StudentRosterEntry[];
  statuses: Record<string, AttendanceStatus>;
  studentClass: string;
  studentSection: string;
  date: string;
  teacherUid: string;
  teacherName: string;
}): Promise<void> {
  const CHUNK_SIZE = 400;
  try {
    for (let i = 0; i < input.students.length; i += CHUNK_SIZE) {
      const chunk = input.students.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const student of chunk) {
        const status = input.statuses[student.studentKey] ?? 'present';
        const ref = doc(
          db,
          'studentRecords',
          student.studentKey,
          'attendance',
          input.date
        );
        batch.set(ref, {
          studentKey: student.studentKey,
          studentClass: input.studentClass,
          studentSection: input.studentSection,
          date: input.date,
          status,
          teacherUid: input.teacherUid,
          teacherName: input.teacherName.trim().slice(0, 120),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'studentRecords/attendance');
  }
}

export async function fetchResultsForClassExamSubject(
  students: StudentRosterEntry[],
  studentClass: string,
  examName: string,
  subject: string
): Promise<Record<string, { marks: string; fullMarks: string }>> {
  const resultMap: Record<string, { marks: string; fullMarks: string }> = {};
  const trimmedSubject = subject.trim().toLowerCase();
  if (students.length === 0 || !trimmedSubject) return resultMap;

  try {
    await Promise.all(
      students.map(async (student) => {
        const q = query(
          collection(db, 'studentRecords', student.studentKey, 'results'),
          where('studentClass', '==', studentClass)
        );
        const snap = await getDocs(q);
        for (const docSnap of snap.docs) {
          const data = docSnap.data() as Omit<ResultRecord, 'id'>;
          if (
            data.examName === examName &&
            data.subject.trim().toLowerCase() === trimmedSubject
          ) {
            resultMap[student.studentKey] = {
              marks: String(data.marks),
              fullMarks: String(data.fullMarks),
            };
            break;
          }
        }
      })
    );
    return resultMap;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'studentRecords/results');
  }
}

export async function saveResultsBatch(input: {
  entries: Array<{
    studentKey: string;
    marks: number;
    fullMarks: number;
    grade: string;
  }>;
  studentClass: string;
  studentSection: string;
  examName: string;
  subject: string;
  teacherUid: string;
  teacherName: string;
}): Promise<void> {
  const resultId = buildResultDocId(input.examName, input.subject);
  const CHUNK_SIZE = 400;

  try {
    for (let i = 0; i < input.entries.length; i += CHUNK_SIZE) {
      const chunk = input.entries.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const entry of chunk) {
        const ref = doc(
          db,
          'studentRecords',
          entry.studentKey,
          'results',
          resultId
        );
        batch.set(ref, {
          studentKey: entry.studentKey,
          studentClass: input.studentClass,
          studentSection: input.studentSection,
          examName: input.examName.trim().slice(0, 80),
          subject: input.subject.trim().slice(0, 80),
          marks: entry.marks,
          fullMarks: entry.fullMarks,
          grade: entry.grade.trim().slice(0, 10),
          teacherUid: input.teacherUid,
          teacherName: input.teacherName.trim().slice(0, 120),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'studentRecords/results');
  }
}

export async function fetchStudentNotes(
  studentKey: string,
  studentClass: string
): Promise<TeacherNoteRecord[]> {
  try {
    const q = query(
      collection(db, 'studentRecords', studentKey, 'notes'),
      where('studentClass', '==', studentClass)
    );
    const snap = await getDocs(q);
    const items: TeacherNoteRecord[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<TeacherNoteRecord, 'id'>),
    }));
    return items.sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      const aMs = toEpochMs(a.createdAt) ?? 0;
      const bMs = toEpochMs(b.createdAt) ?? 0;
      return bMs - aMs;
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.LIST,
      `studentRecords/${studentKey}/notes`
    );
  }
}

export async function saveTeacherNote(input: {
  studentKey: string;
  studentClass: string;
  studentSection: string;
  text: string;
  date: string;
  category: string;
  teacherUid: string;
  teacherName: string;
}): Promise<void> {
  try {
    await addDoc(
      collection(db, 'studentRecords', input.studentKey, 'notes'),
      {
        studentKey: input.studentKey,
        studentClass: input.studentClass,
        studentSection: input.studentSection,
        text: input.text.trim().slice(0, 1500),
        date: input.date.trim(),
        category: input.category.trim().slice(0, 40),
        teacherUid: input.teacherUid,
        teacherName: input.teacherName.trim().slice(0, 120),
        createdAt: serverTimestamp(),
      }
    );
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.CREATE,
      `studentRecords/${input.studentKey}/notes`
    );
  }
}

export async function fetchClassHomework(
  sampleStudentKey: string,
  studentClass: string,
  studentSection: string
): Promise<HomeworkRecord[]> {
  try {
    const q = query(
      collection(db, 'studentRecords', sampleStudentKey, 'homework'),
      where('studentClass', '==', studentClass)
    );
    const snap = await getDocs(q);
    const items: HomeworkRecord[] = snap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<HomeworkRecord, 'id'>),
      }))
      .filter((item) => item.studentSection === studentSection);

    return items.sort((a, b) => {
      if (a.dueDate !== b.dueDate) return b.dueDate.localeCompare(a.dueDate);
      const aMs = toEpochMs(a.createdAt) ?? 0;
      const bMs = toEpochMs(b.createdAt) ?? 0;
      return bMs - aMs;
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.LIST,
      `studentRecords/${sampleStudentKey}/homework`
    );
  }
}

export async function saveClassHomework(input: {
  students: StudentRosterEntry[];
  studentClass: string;
  studentSection: string;
  subject: string;
  text: string;
  dueDate: string;
  teacherUid: string;
  teacherName: string;
}): Promise<void> {
  const homeworkId = `hw_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;
  const CHUNK_SIZE = 400;

  try {
    for (let i = 0; i < input.students.length; i += CHUNK_SIZE) {
      const chunk = input.students.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const student of chunk) {
        const ref = doc(
          db,
          'studentRecords',
          student.studentKey,
          'homework',
          homeworkId
        );
        batch.set(ref, {
          studentKey: student.studentKey,
          studentClass: input.studentClass,
          studentSection: input.studentSection,
          subject: input.subject.trim().slice(0, 80),
          text: input.text.trim().slice(0, 1500),
          dueDate: input.dueDate.trim(),
          teacherUid: input.teacherUid,
          teacherName: input.teacherName.trim().slice(0, 120),
          createdAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'studentRecords/homework');
  }
}

// ---------------------------------------------------------------------------
// Student & Approved Guardian Real-time Dashboard Subscriptions
// ---------------------------------------------------------------------------

export function subscribeStudentAttendance(
  studentKey: string,
  onData: (records: AttendanceRecord[]) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const path = `studentRecords/${studentKey}/attendance`;
  return onSnapshot(
    collection(db, 'studentRecords', studentKey, 'attendance'),
    (snap) => {
      const items: AttendanceRecord[] = snap.docs.map(
        (d) => d.data() as AttendanceRecord
      );
      items.sort((a, b) => b.date.localeCompare(a.date));
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export function subscribeStudentResults(
  studentKey: string,
  onData: (records: ResultRecord[]) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const path = `studentRecords/${studentKey}/results`;
  return onSnapshot(
    collection(db, 'studentRecords', studentKey, 'results'),
    (snap) => {
      const items: ResultRecord[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ResultRecord, 'id'>),
      }));
      items.sort((a, b) => {
        const aMs = toEpochMs(a.updatedAt) ?? 0;
        const bMs = toEpochMs(b.updatedAt) ?? 0;
        if (bMs !== aMs) return bMs - aMs;
        return a.subject.localeCompare(b.subject);
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export function subscribeStudentNotes(
  studentKey: string,
  onData: (records: TeacherNoteRecord[]) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const path = `studentRecords/${studentKey}/notes`;
  return onSnapshot(
    collection(db, 'studentRecords', studentKey, 'notes'),
    (snap) => {
      const items: TeacherNoteRecord[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<TeacherNoteRecord, 'id'>),
      }));
      items.sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        const aMs = toEpochMs(a.createdAt) ?? 0;
        const bMs = toEpochMs(b.createdAt) ?? 0;
        return bMs - aMs;
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export function subscribeStudentHomework(
  studentKey: string,
  onData: (records: HomeworkRecord[]) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const path = `studentRecords/${studentKey}/homework`;
  return onSnapshot(
    collection(db, 'studentRecords', studentKey, 'homework'),
    (snap) => {
      const items: HomeworkRecord[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<HomeworkRecord, 'id'>),
      }));
      items.sort((a, b) => {
        const aMs = toEpochMs(a.createdAt) ?? 0;
        const bMs = toEpochMs(b.createdAt) ?? 0;
        if (bMs !== aMs) return bMs - aMs;
        return b.dueDate.localeCompare(a.dueDate);
      });
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}
