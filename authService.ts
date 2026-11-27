import { FirebaseError } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { siteContent } from '../content';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import type {
  GuardianChild,
  GuardianUserProfile,
  Language,
  StudentUserProfile,
  TeacherUserProfile,
  UserProfile,
} from '../types';

export class DuplicateStudentError extends Error {
  constructor() {
    super('DUPLICATE_STUDENT');
    this.name = 'DuplicateStudentError';
  }
}

export interface StudentRegistrationInput {
  name: string;
  roll: string;
  studentId: string;
  studentClass: string;
  section: string;
  phone: string;
  email: string;
  password?: string;
}

export interface GuardianChildInput {
  name: string;
  roll: string;
  studentId: string;
  studentClass: string;
  section: string;
}

export interface GuardianRegistrationInput {
  name: string;
  phone: string;
  email: string;
  password?: string;
  children: GuardianChildInput[];
}

export interface TeacherRegistrationInput {
  name: string;
  phone: string;
  email: string;
  password?: string;
  designation: string;
  subjects: string;
  classes: string[];
  employeeId?: string;
}

export interface StudentProfileUpdateInput {
  name: string;
  roll: string;
  studentId: string;
  studentClass: string;
  section: string;
  phone: string;
}

export interface GuardianProfileUpdateInput {
  name: string;
  phone: string;
  children: GuardianChildInput[];
}

export interface TeacherProfileUpdateInput {
  name: string;
  phone: string;
  designation: string;
  subjects: string;
  classes: string[];
  employeeId?: string;
}

function normalizeRegistryPart(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function buildStudentRegistryKey(
  studentClass: string,
  roll: string,
  studentId: string
): string {
  return `${normalizeRegistryPart(studentClass)}__${normalizeRegistryPart(
    roll
  )}__${normalizeRegistryPart(studentId)}`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidBangladeshPhone(phone: string): boolean {
  return /^01\d{9}$/.test(phone.trim());
}

function sanitizeChildren(children: GuardianChildInput[]): GuardianChild[] {
  return children.slice(0, 6).map((child) => ({
    name: child.name.trim().slice(0, 120),
    roll: child.roll.trim().slice(0, 30),
    studentId: child.studentId.trim().slice(0, 40),
    class: child.studentClass.trim().slice(0, 40),
    section: child.section.trim().slice(0, 40),
    linkStatus: 'pending',
  }));
}

function sanitizeClasses(classes: string[]): string[] {
  const unique = Array.from(
    new Set(
      classes
        .map((c) => c.trim().slice(0, 40))
        .filter((c) => c.length > 0)
    )
  );
  return unique.slice(0, 20);
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) {
      return null;
    }
    const profile = snap.data() as UserProfile;
    if (profile.role === 'student') {
      const expectedKey = buildStudentRegistryKey(
        profile.class,
        profile.roll,
        profile.studentId
      );
      let nextProfile: StudentUserProfile = profile;
      if (profile.studentKey !== expectedKey) {
        try {
          await updateDoc(doc(db, 'users', uid), { studentKey: expectedKey });
          nextProfile = { ...profile, studentKey: expectedKey };
        } catch {
          nextProfile = { ...profile, studentKey: expectedKey };
        }
      }
      // Ensure non-PII academic roster directory entry exists for approved teachers & admins
      try {
        await setDoc(doc(db, 'studentRoster', expectedKey), {
          studentKey: expectedKey,
          uid,
          name: nextProfile.name,
          roll: nextProfile.roll,
          studentId: nextProfile.studentId,
          class: nextProfile.class,
          section: nextProfile.section,
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Non-fatal if roster backfill cannot be completed
      }
      return nextProfile;
    }
    return profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function loginWithEmail(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
}

export async function loginWithGoogle() {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function requestPasswordReset(email: string) {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function logoutUser() {
  await signOut(auth);
}

async function commitStudentProfileBatch(
  user: User,
  input: StudentRegistrationInput
): Promise<StudentUserProfile> {
  const trimmedName = input.name.trim().slice(0, 120);
  const trimmedRoll = input.roll.trim().slice(0, 30);
  const trimmedStudentId = input.studentId.trim().slice(0, 40);
  const trimmedClass = input.studentClass.trim().slice(0, 40);
  const trimmedSection = input.section.trim().slice(0, 40);
  const trimmedPhone = input.phone.trim();
  const trimmedEmail = input.email.trim().slice(0, 160);

  const registryKey = buildStudentRegistryKey(
    trimmedClass,
    trimmedRoll,
    trimmedStudentId
  );

  // 1. Check uniqueness for Class + Roll + ID before batch commit
  const registryPath = `studentRegistry/${registryKey}`;
  let registrySnap;
  try {
    registrySnap = await getDoc(doc(db, 'studentRegistry', registryKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, registryPath);
  }

  if (registrySnap.exists()) {
    throw new DuplicateStudentError();
  }

  // 2. Atomically create studentRegistry/{registryKey} and users/{uid}
  const batch = writeBatch(db);
  batch.set(doc(db, 'studentRegistry', registryKey), {
    uid: user.uid,
    createdAt: serverTimestamp(),
  });

  const profilePayload: StudentUserProfile = {
    role: 'student',
    name: trimmedName,
    roll: trimmedRoll,
    studentId: trimmedStudentId,
    class: trimmedClass,
    section: trimmedSection,
    phone: trimmedPhone,
    email: trimmedEmail,
    studentKey: registryKey,
    createdAt: serverTimestamp(),
  };

  batch.set(doc(db, 'users', user.uid), profilePayload);
  batch.set(doc(db, 'studentRoster', registryKey), {
    studentKey: registryKey,
    uid: user.uid,
    name: trimmedName,
    roll: trimmedRoll,
    studentId: trimmedStudentId,
    class: trimmedClass,
    section: trimmedSection,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    // Re-check if another concurrent signup claimed the same Class + Roll + ID
    try {
      const checkSnap = await getDoc(doc(db, 'studentRegistry', registryKey));
      if (checkSnap.exists()) {
        throw new DuplicateStudentError();
      }
    } catch (innerError) {
      if (innerError instanceof DuplicateStudentError) {
        throw innerError;
      }
    }
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }

  return profilePayload;
}

async function commitGuardianProfile(
  user: User,
  input: GuardianRegistrationInput
): Promise<GuardianUserProfile> {
  const profilePayload: GuardianUserProfile = {
    role: 'guardian',
    name: input.name.trim().slice(0, 120),
    phone: input.phone.trim(),
    email: input.email.trim().slice(0, 160),
    children: sanitizeChildren(input.children),
    createdAt: serverTimestamp(),
  };

  const path = `users/${user.uid}`;
  try {
    await setDoc(doc(db, 'users', user.uid), profilePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return profilePayload;
}

async function commitTeacherProfile(
  user: User,
  input: TeacherRegistrationInput
): Promise<TeacherUserProfile> {
  const profilePayload: TeacherUserProfile = {
    role: 'teacher',
    approved: false,
    name: input.name.trim().slice(0, 120),
    phone: input.phone.trim(),
    email: input.email.trim().slice(0, 160),
    designation: input.designation.trim().slice(0, 80),
    subjects: input.subjects.trim().slice(0, 200),
    classes: sanitizeClasses(input.classes),
    employeeId: (input.employeeId ?? '').trim().slice(0, 40),
    createdAt: serverTimestamp(),
  };

  const path = `users/${user.uid}`;
  try {
    await setDoc(doc(db, 'users', user.uid), profilePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return profilePayload;
}

export async function registerStudentWithEmail(
  input: StudentRegistrationInput
): Promise<StudentUserProfile> {
  if (!input.password) {
    throw new Error('PASSWORD_REQUIRED');
  }

  const credential = await createUserWithEmailAndPassword(
    auth,
    input.email.trim(),
    input.password
  );

  try {
    const profile = await commitStudentProfileBatch(credential.user, input);
    try {
      await updateProfile(credential.user, {
        displayName: profile.name,
      });
    } catch {
      // Non-fatal if displayName update fails
    }
    return profile;
  } catch (error) {
    // Roll back freshly created Auth account so no orphan Auth user remains on duplicate/failure
    try {
      await deleteUser(credential.user);
    } catch {
      // Ignore cleanup failure
    }
    throw error;
  }
}

export async function registerGuardianWithEmail(
  input: GuardianRegistrationInput
): Promise<GuardianUserProfile> {
  if (!input.password) {
    throw new Error('PASSWORD_REQUIRED');
  }

  const credential = await createUserWithEmailAndPassword(
    auth,
    input.email.trim(),
    input.password
  );

  try {
    const profile = await commitGuardianProfile(credential.user, input);
    try {
      await updateProfile(credential.user, {
        displayName: profile.name,
      });
    } catch {
      // Non-fatal
    }
    return profile;
  } catch (error) {
    try {
      await deleteUser(credential.user);
    } catch {
      // Ignore cleanup failure
    }
    throw error;
  }
}

export async function registerTeacherWithEmail(
  input: TeacherRegistrationInput
): Promise<TeacherUserProfile> {
  if (!input.password) {
    throw new Error('PASSWORD_REQUIRED');
  }

  const credential = await createUserWithEmailAndPassword(
    auth,
    input.email.trim(),
    input.password
  );

  try {
    const profile = await commitTeacherProfile(credential.user, input);
    try {
      await updateProfile(credential.user, {
        displayName: profile.name,
      });
    } catch {
      // Non-fatal
    }
    return profile;
  } catch (error) {
    try {
      await deleteUser(credential.user);
    } catch {
      // Ignore cleanup failure
    }
    throw error;
  }
}

export async function completeGoogleStudentProfile(
  user: User,
  input: StudentRegistrationInput
): Promise<StudentUserProfile> {
  const profile = await commitStudentProfileBatch(user, input);
  if (!user.displayName && profile.name) {
    try {
      await updateProfile(user, { displayName: profile.name });
    } catch {
      // Non-fatal
    }
  }
  return profile;
}

export async function completeGoogleGuardianProfile(
  user: User,
  input: GuardianRegistrationInput
): Promise<GuardianUserProfile> {
  const profile = await commitGuardianProfile(user, input);
  if (!user.displayName && profile.name) {
    try {
      await updateProfile(user, { displayName: profile.name });
    } catch {
      // Non-fatal
    }
  }
  return profile;
}

export async function completeGoogleTeacherProfile(
  user: User,
  input: TeacherRegistrationInput
): Promise<TeacherUserProfile> {
  const profile = await commitTeacherProfile(user, input);
  if (!user.displayName && profile.name) {
    try {
      await updateProfile(user, { displayName: profile.name });
    } catch {
      // Non-fatal
    }
  }
  return profile;
}

export async function updateStudentProfile(
  uid: string,
  prevProfile: StudentUserProfile,
  updates: StudentProfileUpdateInput
): Promise<StudentUserProfile> {
  const trimmedName = updates.name.trim().slice(0, 120);
  const trimmedRoll = updates.roll.trim().slice(0, 30);
  const trimmedStudentId = updates.studentId.trim().slice(0, 40);
  const trimmedClass = updates.studentClass.trim().slice(0, 40);
  const trimmedSection = updates.section.trim().slice(0, 40);
  const trimmedPhone = updates.phone.trim();

  const oldKey = buildStudentRegistryKey(
    prevProfile.class,
    prevProfile.roll,
    prevProfile.studentId
  );
  const newKey = buildStudentRegistryKey(
    trimmedClass,
    trimmedRoll,
    trimmedStudentId
  );

  const userUpdates = {
    name: trimmedName,
    roll: trimmedRoll,
    studentId: trimmedStudentId,
    class: trimmedClass,
    section: trimmedSection,
    phone: trimmedPhone,
    studentKey: newKey,
  };

  if (oldKey === newKey) {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), userUpdates);
    batch.set(doc(db, 'studentRoster', newKey), {
      studentKey: newKey,
      uid,
      name: trimmedName,
      roll: trimmedRoll,
      studentId: trimmedStudentId,
      class: trimmedClass,
      section: trimmedSection,
      updatedAt: serverTimestamp(),
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
    }
  } else {
    const newRegistryPath = `studentRegistry/${newKey}`;
    let existingSnap;
    try {
      existingSnap = await getDoc(doc(db, 'studentRegistry', newKey));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, newRegistryPath);
    }

    if (existingSnap.exists()) {
      throw new DuplicateStudentError();
    }

    const batch = writeBatch(db);
    batch.delete(doc(db, 'studentRegistry', oldKey));
    batch.set(doc(db, 'studentRegistry', newKey), {
      uid,
      createdAt: serverTimestamp(),
    });
    batch.delete(doc(db, 'studentRoster', oldKey));
    batch.set(doc(db, 'studentRoster', newKey), {
      studentKey: newKey,
      uid,
      name: trimmedName,
      roll: trimmedRoll,
      studentId: trimmedStudentId,
      class: trimmedClass,
      section: trimmedSection,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', uid), userUpdates);

    try {
      await batch.commit();
    } catch (error) {
      try {
        const checkSnap = await getDoc(doc(db, 'studentRegistry', newKey));
        if (checkSnap.exists()) {
          throw new DuplicateStudentError();
        }
      } catch (innerError) {
        if (innerError instanceof DuplicateStudentError) {
          throw innerError;
        }
      }
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
    }
  }

  return {
    ...prevProfile,
    ...userUpdates,
  };
}

export async function updateGuardianProfile(
  uid: string,
  prevProfile: GuardianUserProfile,
  updates: GuardianProfileUpdateInput
): Promise<GuardianUserProfile> {
  const sanitized = {
    name: updates.name.trim().slice(0, 120),
    phone: updates.phone.trim(),
    children: sanitizeChildren(updates.children),
  };

  try {
    await updateDoc(doc(db, 'users', uid), sanitized);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }

  return {
    ...prevProfile,
    ...sanitized,
  };
}

export async function updateTeacherProfile(
  uid: string,
  prevProfile: TeacherUserProfile,
  updates: TeacherProfileUpdateInput
): Promise<TeacherUserProfile> {
  const sanitized = {
    name: updates.name.trim().slice(0, 120),
    phone: updates.phone.trim(),
    designation: updates.designation.trim().slice(0, 80),
    subjects: updates.subjects.trim().slice(0, 200),
    classes: sanitizeClasses(updates.classes),
    employeeId: (updates.employeeId ?? '').trim().slice(0, 40),
  };

  try {
    await updateDoc(doc(db, 'users', uid), sanitized);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }

  return {
    ...prevProfile,
    ...sanitized,
  };
}

export function mapAuthError(error: unknown, lang: Language): string {
  const msgs = siteContent.auth.errors;

  if (error instanceof DuplicateStudentError) {
    return msgs.duplicateStudent[lang];
  }

  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/email-already-in-use':
        return msgs.emailInUse[lang];
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return msgs.wrongPassword[lang];
      case 'auth/user-not-found':
        return msgs.userNotFound[lang];
      case 'auth/popup-closed-by-user':
      case 'auth/cancelled-popup-request':
        return msgs.popupClosed[lang];
      case 'auth/popup-blocked':
        return msgs.popupBlocked[lang];
      case 'auth/too-many-requests':
        return msgs.tooManyRequests[lang];
      case 'auth/invalid-email':
        return msgs.invalidEmail[lang];
      case 'auth/weak-password':
        return msgs.passwordMin[lang];
      case 'auth/operation-not-allowed':
        return msgs.emailPasswordDisabled[lang];
      case 'auth/network-request-failed':
        return msgs.networkError[lang];
      default:
        return msgs.generic[lang];
    }
  }

  if (error instanceof Error && error.message.includes('DUPLICATE_STUDENT')) {
    return msgs.duplicateStudent[lang];
  }

  return msgs.generic[lang];
}
