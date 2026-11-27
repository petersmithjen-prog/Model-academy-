import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { Language, LinkRequestRecord, LinkRequestStatus } from '../types';

export const DAILY_LINK_REQUEST_LIMIT = 5;
export const LINK_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export class DailyLimitReachedError extends Error {
  constructor() {
    super('DAILY_LIMIT_REACHED');
    this.name = 'DailyLimitReachedError';
  }
}

export class OpenRequestExistsError extends Error {
  constructor() {
    super('OPEN_REQUEST_EXISTS');
    this.name = 'OpenRequestExistsError';
  }
}

export class RejectedCooldownError extends Error {
  constructor() {
    super('REJECTED_COOLDOWN');
    this.name = 'RejectedCooldownError';
  }
}

export function toEpochMs(value: unknown): number | null {
  if (!value) return null;
  if (typeof value === 'number') return value;
  if (value instanceof Date) return value.getTime();
  if (
    typeof value === 'object' &&
    'toMillis' in value &&
    typeof (value as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  if (
    typeof value === 'object' &&
    'seconds' in value &&
    typeof (value as { seconds: number }).seconds === 'number'
  ) {
    return (value as { seconds: number }).seconds * 1000;
  }
  return null;
}

export function formatRequestDate(value: unknown, lang: Language): string {
  const ms = toEpochMs(value);
  if (!ms) return '';
  try {
    return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toLocaleDateString();
  }
}

function sortByNewest(records: LinkRequestRecord[]): LinkRequestRecord[] {
  return [...records].sort((a, b) => {
    const aMs = toEpochMs(a.createdAt) ?? Date.now();
    const bMs = toEpochMs(b.createdAt) ?? Date.now();
    return bMs - aMs;
  });
}

export function getLatestRequestForStudentKey(
  requests: LinkRequestRecord[],
  studentKey: string
): LinkRequestRecord | null {
  for (const req of requests) {
    if (req.studentKey === studentKey) {
      return req;
    }
  }
  return null;
}

export function countRequestsInLast24Hours(
  requests: LinkRequestRecord[],
  nowMs = Date.now()
): number {
  return requests.filter((req) => {
    const createdMs = toEpochMs(req.createdAt);
    if (createdMs === null) {
      // Optimistic local write whose serverTimestamp has not yet resolved
      return true;
    }
    return nowMs - createdMs < LINK_COOLDOWN_MS;
  }).length;
}

export function canResendAfterRejection(
  req: LinkRequestRecord,
  nowMs = Date.now()
): boolean {
  const refMs = toEpochMs(req.updatedAt) ?? toEpochMs(req.createdAt);
  if (refMs === null) return false;
  return nowMs - refMs >= LINK_COOLDOWN_MS;
}

export function subscribeGuardianLinkRequests(
  guardianUid: string,
  onData: (requests: LinkRequestRecord[]) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const q = query(
    collection(db, 'linkRequests'),
    where('guardianUid', '==', guardianUid)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: LinkRequestRecord[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<LinkRequestRecord, 'id'>),
      }));
      onData(sortByNewest(items));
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

export function subscribeStudentLinkRequests(
  studentKey: string,
  onData: (requests: LinkRequestRecord[]) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const q = query(
    collection(db, 'linkRequests'),
    where('studentKey', '==', studentKey)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: LinkRequestRecord[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<LinkRequestRecord, 'id'>),
      }));
      onData(sortByNewest(items));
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

export interface SendLinkRequestInput {
  guardianUid: string;
  guardianName: string;
  guardianPhone: string;
  studentKey: string;
  existingRequests: LinkRequestRecord[];
}

export async function sendGuardianLinkRequest(
  input: SendLinkRequestInput
): Promise<void> {
  const nowMs = Date.now();
  const dailyCount = countRequestsInLast24Hours(input.existingRequests, nowMs);
  if (dailyCount >= DAILY_LINK_REQUEST_LIMIT) {
    throw new DailyLimitReachedError();
  }

  const latest = getLatestRequestForStudentKey(
    input.existingRequests,
    input.studentKey
  );
  if (latest) {
    if (latest.status === 'pending' || latest.status === 'approved') {
      throw new OpenRequestExistsError();
    }
    if (
      latest.status === 'rejected' &&
      !canResendAfterRejection(latest, nowMs)
    ) {
      throw new RejectedCooldownError();
    }
  }

  try {
    await addDoc(collection(db, 'linkRequests'), {
      guardianUid: input.guardianUid,
      guardianName: input.guardianName.trim().slice(0, 120),
      guardianPhone: input.guardianPhone.trim(),
      studentKey: input.studentKey,
      status: 'pending' satisfies LinkRequestStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'linkRequests');
  }
}

export async function respondToLinkRequest(
  req: LinkRequestRecord,
  status: 'approved' | 'rejected' | 'revoked'
): Promise<void> {
  const path = `linkRequests/${req.id}`;
  const grantId = `${req.guardianUid}__${req.studentKey}`;
  const batch = writeBatch(db);

  batch.update(doc(db, 'linkRequests', req.id), {
    status,
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'guardianLinks', grantId), {
    guardianUid: req.guardianUid,
    studentKey: req.studentKey,
    requestId: req.id,
    active: status === 'approved',
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
