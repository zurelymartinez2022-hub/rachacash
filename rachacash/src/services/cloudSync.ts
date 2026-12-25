import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import type {
  AppState,
  HabitCounter,
  HabitPresetKey,
  RelapseRecord,
  ThemeMode,
  ThemeStyle,
} from '../types';

const MAX_NAME_LEN = 60;
const MAX_NOTE_LEN = 120;
const MAX_DISPLAY_NAME_LEN = 100;
const MAX_ISO_LEN = 64;
const MAX_ID_LEN = 128;
const MAX_WEEKLY_CLP = 50000000;
const MIN_WEEKLY_CLP = 500;
const MAX_MS = 10000000000000;
const MAX_SAVED_CLP = 10000000000;
const VALID_PRESETS: ReadonlyArray<HabitPresetKey> = [
  'delivery',
  'cigarros',
  'alcohol',
  'cafe',
  'compras',
  'apuestas',
  'custom',
];

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, MAX_ID_LEN);
  return cleaned || `id_${Date.now()}`;
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function clampWeekly(value: number): number {
  const n = Number.isFinite(value) ? value : 10000;
  return Math.min(MAX_WEEKLY_CLP, Math.max(MIN_WEEKLY_CLP, n));
}

function sanitizePreset(key: string): HabitPresetKey {
  return (VALID_PRESETS as ReadonlyArray<string>).includes(key)
    ? (key as HabitPresetKey)
    : 'custom';
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export interface CloudSnapshot {
  profile: {
    themeMode: ThemeMode;
    themeStyle: ThemeStyle;
    isPro: boolean;
    proActivatedAt: string | null;
  };
  counters: HabitCounter[];
}

export async function loadOrCreateUserCloudData(
  user: User,
  localState: AppState
): Promise<CloudSnapshot> {
  const uid = sanitizeId(user.uid);
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  let profile: CloudSnapshot['profile'];
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const displayName = clampString(user.displayName ?? '', MAX_DISPLAY_NAME_LEN);
      const email = clampString(user.email ?? '', 254);
      const proActive = Boolean(localState.isPro);
      const newProfile: Record<string, unknown> = {
        uid,
        email,
        displayName,
        themeMode: localState.themeMode,
        themeStyle: proActive ? localState.themeStyle : 'standard',
        isPro: proActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (proActive && localState.proActivatedAt) {
        newProfile.proActivatedAt = localState.proActivatedAt.slice(0, MAX_ISO_LEN);
      }
      await setDoc(userRef, newProfile);
      profile = {
        themeMode: localState.themeMode,
        themeStyle: proActive ? localState.themeStyle : 'standard',
        isPro: proActive,
        proActivatedAt: proActive ? localState.proActivatedAt : null,
      };
    } else {
      const data = snap.data();
      const mergedPro = Boolean(data.isPro) || Boolean(localState.isPro);
      const mergedProAt =
        typeof data.proActivatedAt === 'string'
          ? data.proActivatedAt
          : localState.proActivatedAt;

      if (localState.isPro && !data.isPro) {
        const upgradePayload: Record<string, unknown> = {
          isPro: true,
          themeStyle: localState.themeStyle,
          updatedAt: serverTimestamp(),
        };
        if (mergedProAt) {
          upgradePayload.proActivatedAt = mergedProAt.slice(0, MAX_ISO_LEN);
        }
        await updateDoc(userRef, upgradePayload);
      }

      profile = {
        themeMode: data.themeMode === 'light' ? 'light' : 'dark',
        themeStyle:
          data.themeStyle === 'gold' || data.themeStyle === 'cyber'
            ? mergedPro
              ? data.themeStyle
              : 'standard'
            : 'standard',
        isPro: mergedPro,
        proActivatedAt: mergedPro ? mergedProAt ?? null : null,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  // Load counters bounded with limit(50) and scoped by ownerId
  const countersPath = `users/${uid}/counters`;
  const counters: HabitCounter[] = [];
  try {
    const q = query(
      collection(db, 'users', uid, 'counters'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    for (const cDoc of snap.docs) {
      const d = cDoc.data();
      const counterId = sanitizeId(String(d.id ?? cDoc.id));
      const relapsesPath = `users/${uid}/counters/${counterId}/relapses`;
      const relapses: RelapseRecord[] = [];
      try {
        const rq = query(
          collection(db, 'users', uid, 'counters', counterId, 'relapses'),
          where('ownerId', '==', uid),
          limit(20)
        );
        const rSnap = await getDocs(rq);
        for (const rDoc of rSnap.docs) {
          const rd = rDoc.data();
          relapses.push({
            id: sanitizeId(String(rd.id ?? rDoc.id)),
            habitName: String(rd.habitName ?? ''),
            startedAt: String(rd.startedAt ?? new Date().toISOString()),
            endedAt: String(rd.endedAt ?? new Date().toISOString()),
            durationMs: Number(rd.durationMs ?? 0),
            savedCLP: Number(rd.savedCLP ?? 0),
            note: typeof rd.note === 'string' && rd.note ? rd.note : undefined,
          });
        }
        relapses.sort(
          (a, b) => new Date(b.endedAt).getTime() - new Date(a.endedAt).getTime()
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, relapsesPath);
      }

      counters.push({
        id: counterId,
        name: String(d.name ?? 'Hábito'),
        presetKey: sanitizePreset(String(d.presetKey ?? 'custom')),
        weeklySpendCLP: Number(d.weeklySpendCLP ?? 10000),
        startedAt: String(d.startedAt ?? new Date().toISOString()),
        bestStreakMs: Number(d.bestStreakMs ?? 0),
        relapseHistory: relapses,
        createdAt: String(d.startedAt ?? new Date().toISOString()),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, countersPath);
  }

  return { profile, counters };
}

export async function saveCounterToCloud(
  uidRaw: string,
  counter: HabitCounter
): Promise<void> {
  const uid = sanitizeId(uidRaw);
  const counterId = sanitizeId(counter.id);
  const path = `users/${uid}/counters/${counterId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'counters', counterId), {
      id: counterId,
      ownerId: uid,
      name: clampString(counter.name, MAX_NAME_LEN) || 'Hábito',
      presetKey: sanitizePreset(counter.presetKey),
      weeklySpendCLP: clampWeekly(counter.weeklySpendCLP),
      startedAt: counter.startedAt.slice(0, MAX_ISO_LEN),
      bestStreakMs: Math.min(MAX_MS, Math.max(0, Math.floor(counter.bestStreakMs))),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCounterInCloud(
  uidRaw: string,
  counterIdRaw: string,
  patch: {
    name: string;
    presetKey: HabitPresetKey;
    weeklySpendCLP: number;
    startedAt: string;
  }
): Promise<void> {
  const uid = sanitizeId(uidRaw);
  const counterId = sanitizeId(counterIdRaw);
  const path = `users/${uid}/counters/${counterId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'counters', counterId), {
      name: clampString(patch.name, MAX_NAME_LEN) || 'Hábito',
      presetKey: sanitizePreset(patch.presetKey),
      weeklySpendCLP: clampWeekly(patch.weeklySpendCLP),
      startedAt: patch.startedAt.slice(0, MAX_ISO_LEN),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordRelapseInCloud(
  uidRaw: string,
  counterIdRaw: string,
  newStartedAt: string,
  bestStreakMs: number,
  record: RelapseRecord
): Promise<void> {
  const uid = sanitizeId(uidRaw);
  const counterId = sanitizeId(counterIdRaw);
  const relapseId = sanitizeId(record.id);
  const path = `users/${uid}/counters/${counterId}/relapses/${relapseId}`;
  try {
    const batch = writeBatch(db);
    const counterRef = doc(db, 'users', uid, 'counters', counterId);
    const relapseRef = doc(db, 'users', uid, 'counters', counterId, 'relapses', relapseId);

    batch.update(counterRef, {
      startedAt: newStartedAt.slice(0, MAX_ISO_LEN),
      bestStreakMs: Math.min(MAX_MS, Math.max(0, Math.floor(bestStreakMs))),
      updatedAt: serverTimestamp(),
    });

    const relapsePayload: Record<string, unknown> = {
      id: relapseId,
      ownerId: uid,
      counterId,
      habitName: clampString(record.habitName, MAX_NAME_LEN) || 'Hábito',
      startedAt: record.startedAt.slice(0, MAX_ISO_LEN),
      endedAt: record.endedAt.slice(0, MAX_ISO_LEN),
      durationMs: Math.min(MAX_MS, Math.max(0, Math.floor(record.durationMs))),
      savedCLP: Math.min(MAX_SAVED_CLP, Math.max(0, Number(record.savedCLP.toFixed(2)))),
      createdAt: serverTimestamp(),
    };
    if (record.note && record.note.trim()) {
      relapsePayload.note = clampString(record.note, MAX_NOTE_LEN);
    }

    batch.set(relapseRef, relapsePayload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveRelapseOnlyToCloud(
  uidRaw: string,
  counterIdRaw: string,
  record: RelapseRecord
): Promise<void> {
  const uid = sanitizeId(uidRaw);
  const counterId = sanitizeId(counterIdRaw);
  const relapseId = sanitizeId(record.id);
  const path = `users/${uid}/counters/${counterId}/relapses/${relapseId}`;
  try {
    const relapsePayload: Record<string, unknown> = {
      id: relapseId,
      ownerId: uid,
      counterId,
      habitName: clampString(record.habitName, MAX_NAME_LEN) || 'Hábito',
      startedAt: record.startedAt.slice(0, MAX_ISO_LEN),
      endedAt: record.endedAt.slice(0, MAX_ISO_LEN),
      durationMs: Math.min(MAX_MS, Math.max(0, Math.floor(record.durationMs))),
      savedCLP: Math.min(MAX_SAVED_CLP, Math.max(0, Number(record.savedCLP.toFixed(2)))),
      createdAt: serverTimestamp(),
    };
    if (record.note && record.note.trim()) {
      relapsePayload.note = clampString(record.note, MAX_NOTE_LEN);
    }
    await setDoc(doc(db, 'users', uid, 'counters', counterId, 'relapses', relapseId), relapsePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCounterFromCloud(
  uidRaw: string,
  counterIdRaw: string
): Promise<void> {
  const uid = sanitizeId(uidRaw);
  const counterId = sanitizeId(counterIdRaw);
  const path = `users/${uid}/counters/${counterId}`;
  try {
    // Delete relapses first while parent counter still exists (Master Gate requirement)
    const rq = query(
      collection(db, 'users', uid, 'counters', counterId, 'relapses'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const rSnap = await getDocs(rq);
    if (!rSnap.empty) {
      const batch = writeBatch(db);
      for (const rDoc of rSnap.docs) {
        batch.delete(rDoc.ref);
      }
      await batch.commit();
    }
    await deleteDoc(doc(db, 'users', uid, 'counters', counterId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateUserThemeInCloud(
  uidRaw: string,
  patch: { themeMode?: ThemeMode; themeStyle?: ThemeStyle }
): Promise<void> {
  const uid = sanitizeId(uidRaw);
  const path = `users/${uid}`;
  try {
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (patch.themeMode) payload.themeMode = patch.themeMode;
    if (patch.themeStyle) payload.themeStyle = patch.themeStyle;
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserProInCloud(
  uidRaw: string,
  isPro: boolean,
  proActivatedAt: string | null,
  themeStyle?: ThemeStyle
): Promise<void> {
  const uid = sanitizeId(uidRaw);
  const path = `users/${uid}`;
  try {
    const payload: Record<string, unknown> = {
      isPro,
      proActivatedAt:
        isPro && proActivatedAt
          ? proActivatedAt.slice(0, MAX_ISO_LEN)
          : deleteField(),
      updatedAt: serverTimestamp(),
    };
    if (themeStyle) payload.themeStyle = themeStyle;
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
