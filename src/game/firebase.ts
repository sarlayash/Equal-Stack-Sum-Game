import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDocs,
  collection,
  deleteDoc,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import type { AssessmentRecord } from './assessmentData';
import type { MockAttemptRecord } from './mockExamsData';
import type { LearnerProfile } from './storage';

const firebaseConfig = {
  apiKey: 'AIzaSyCz6bAcN9kCvU6Fp822wq_W9Jc4hfupS48',
  authDomain: 'picture-connect-with-kapil.firebaseapp.com',
  databaseURL: 'https://picture-connect-with-kapil-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'picture-connect-with-kapil',
  storageBucket: 'picture-connect-with-kapil.firebasestorage.app',
  messagingSenderId: '461344041752',
  appId: '1:461344041752:web:be01873e0d4eff25d04c6d',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function formatAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';

  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Google sign-in window was closed before finishing. Please try again.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in window is already open. Please finish or close it.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in popup. Redirecting to Google Sign-In...';
    case 'auth/unauthorized-domain':
      return `Add "${host}" to Authorized domains in Firebase Console (Authentication → Settings → Authorized domains) for project picture-connect-with-kapil.`;
    case 'auth/operation-not-allowed':
      return 'Enable Google under Authentication → Sign-in method in Firebase Console (picture-connect-with-kapil).';
    case 'auth/network-request-failed':
      return 'Network error while reaching Google Sign-In. Check your internet connection and retry.';
    case 'auth/user-disabled':
      return 'This Google account has been disabled in Firebase Authentication.';
    default:
      return 'Could not complete Google sign-in. Please allow popups and try again.';
  }
}

export function userToLearnerProfile(user: User, existing?: LearnerProfile | null): LearnerProfile {
  const fallbackName = user.email ? user.email.split('@')[0] : 'Google Learner';
  return {
    name: user.displayName?.trim() || existing?.name?.trim() || fallbackName,
    org: existing?.org,
    signedInAtIso: existing?.uid === user.uid ? existing.signedInAtIso : new Date().toISOString(),
    uid: user.uid,
    email: user.email ?? existing?.email,
    photoURL: user.photoURL ?? existing?.photoURL,
    provider: 'google',
  };
}

export async function signInWithGoogle(): Promise<User | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    throw err;
  }
}

export async function consumeGoogleRedirectResult(): Promise<User | null> {
  try {
    const result = await getRedirectResult(auth);
    return result?.user ?? null;
  } catch {
    return null;
  }
}

export async function signOutGoogle(): Promise<void> {
  try {
    await signOut(auth);
  } catch {
    // Ignore sign-out errors gracefully when offline
  }
}

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

// --- Best-effort Cloud Sync (Firestore) with graceful fallback to localStorage ---

export async function syncUserProfileToCloud(profile: LearnerProfile): Promise<void> {
  if (!profile.uid) return;
  try {
    await setDoc(
      doc(db, 'users', profile.uid),
      {
        uid: profile.uid,
        name: profile.name,
        email: profile.email ?? null,
        org: profile.org ?? null,
        photoURL: profile.photoURL ?? null,
        provider: 'google',
        updatedAtIso: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch {
    // Firestore may not be provisioned or rules may restrict writes; keep localStorage intact.
  }
}

export async function saveCredentialToCloud(
  uid: string,
  record: AssessmentRecord
): Promise<void> {
  if (!uid || record.isDemo) return;
  try {
    const docId = `${record.id}_${record.issuedAtIso.replace(/[^a-zA-Z0-9]/g, '')}`.slice(0, 120);
    await setDoc(doc(db, 'users', uid, 'assessments', docId), {
      ...record,
      isDemo: false,
      uid,
      savedAtIso: new Date().toISOString(),
    });
  } catch {
    // Graceful local-only fallback
  }
}

export async function loadCredentialsFromCloud(uid: string): Promise<AssessmentRecord[]> {
  if (!uid) return [];
  try {
    const q = query(
      collection(db, 'users', uid, 'assessments'),
      orderBy('issuedAtIso', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as AssessmentRecord;
      return { ...data, isDemo: false };
    });
  } catch {
    return [];
  }
}

export async function saveMockToCloud(uid: string, attempt: MockAttemptRecord): Promise<void> {
  if (!uid) return;
  try {
    const docId = `${attempt.id}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
    await setDoc(doc(db, 'users', uid, 'mocks', docId), {
      ...attempt,
      uid,
      savedAtIso: new Date().toISOString(),
    });
  } catch {
    // Graceful local-only fallback
  }
}

export async function deleteCloudUserData(uid: string): Promise<void> {
  if (!uid) return;
  try {
    const assessSnap = await getDocs(collection(db, 'users', uid, 'assessments'));
    await Promise.all(assessSnap.docs.map((d) => deleteDoc(d.ref)));

    const mockSnap = await getDocs(collection(db, 'users', uid, 'mocks'));
    await Promise.all(mockSnap.docs.map((d) => deleteDoc(d.ref)));

    await deleteDoc(doc(db, 'users', uid));
  } catch {
    // Ignore cloud cleanup errors if Firestore is unavailable
  }
}
