import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAPPED_ADMIN_EMAIL = 'my2791747@gmail.com';

const MAX_DISPLAY_NAME = 120;
const MAX_EMAIL = 254;
const MAX_PHOTO_URL = 1000;
const MAX_UNIT_KERJA = 120;
const MAX_JABATAN = 120;
const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export type UserRole = 'admin' | 'user';
export type UserStatus = 'active' | 'inactive';

export interface AppUserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  role: UserRole;
  status: UserStatus;
  unitKerja?: string;
  jabatan?: string;
  inviteId?: string;
  createdAt?: Timestamp | null;
  lastLoginAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AppUserInvite {
  id: string;
  email: string;
  role: UserRole;
  unitKerja?: string;
  jabatan?: string;
  invitedByUid: string;
  invitedByEmail: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function loginWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function logoutFromApp(): Promise<void> {
  await signOut(auth);
}

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function computeEmailInviteId(email: string): Promise<string> {
  const normalized = email.trim().toLowerCase();
  const data = new TextEncoder().encode(normalized);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function syncUserProfile(user: User): Promise<AppUserProfile | null> {
  const uid = user.uid.trim();
  if (!uid || !VALID_ID_REGEX.test(uid)) return null;
  if (!user.email || !user.emailVerified) return null;

  const normalizedEmail = user.email.trim().toLowerCase().slice(0, MAX_EMAIL);
  const isBootstrapped = normalizedEmail === BOOTSTRAPPED_ADMIN_EMAIL;
  const displayName = (
    user.displayName?.trim() ||
    normalizedEmail.split('@')[0] ||
    'Pengguna SIP-IKK'
  ).slice(0, MAX_DISPLAY_NAME);
  const photoURL = user.photoURL?.trim() ? user.photoURL.trim().slice(0, MAX_PHOTO_URL) : undefined;

  const docPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  let existingSnapData: Partial<AppUserProfile> | null = null;
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      existingSnapData = snap.data() as Partial<AppUserProfile>;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (!existingSnapData) {
    let inviteData: Partial<AppUserInvite> | null = null;
    let inviteId: string | undefined;

    try {
      const candidateId = await computeEmailInviteId(normalizedEmail);
      const inviteRef = doc(db, 'userInvites', candidateId);
      const inviteSnap = await getDoc(inviteRef);
      if (inviteSnap.exists()) {
        inviteData = inviteSnap.data() as Partial<AppUserInvite>;
        inviteId = candidateId;
      }
    } catch {
      // Ignore invite lookup errors on non-invited accounts
    }

    const assignedRole: UserRole = isBootstrapped
      ? 'admin'
      : inviteData?.role === 'admin'
        ? 'admin'
        : 'user';

    const unitKerja = inviteData?.unitKerja?.trim().slice(0, MAX_UNIT_KERJA);
    const jabatan = inviteData?.jabatan?.trim().slice(0, MAX_JABATAN);

    const createPayload: Record<string, unknown> = {
      uid,
      displayName,
      email: normalizedEmail,
      role: assignedRole,
      status: 'active' as UserStatus,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (photoURL) createPayload.photoURL = photoURL;
    if (unitKerja) createPayload.unitKerja = unitKerja;
    if (jabatan) createPayload.jabatan = jabatan;
    if (inviteId && !isBootstrapped) createPayload.inviteId = inviteId;

    try {
      await setDoc(userRef, createPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }

    return {
      uid,
      displayName,
      email: normalizedEmail,
      photoURL,
      role: assignedRole,
      status: 'active',
      unitKerja,
      jabatan,
    };
  }

  const nextRole: UserRole = isBootstrapped
    ? 'admin'
    : existingSnapData.role === 'admin' || existingSnapData.role === 'user'
      ? existingSnapData.role
      : 'user';

  const nextStatus: UserStatus = isBootstrapped
    ? 'active'
    : existingSnapData.status === 'inactive'
      ? 'inactive'
      : 'active';

  const updatePayload: Record<string, unknown> = {
    displayName,
    email: normalizedEmail,
    role: nextRole,
    status: nextStatus,
    lastLoginAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (photoURL) {
    updatePayload.photoURL = photoURL;
  }

  try {
    await updateDoc(userRef, updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }

  return {
    uid,
    displayName,
    email: normalizedEmail,
    photoURL: photoURL || existingSnapData.photoURL,
    role: nextRole,
    status: nextStatus,
    unitKerja: existingSnapData.unitKerja,
    jabatan: existingSnapData.jabatan,
    createdAt: existingSnapData.createdAt,
  };
}

export function subscribeOwnUserProfile(
  uid: string,
  onData: (profile: AppUserProfile | null) => void
): () => void {
  if (!uid || !VALID_ID_REGEX.test(uid)) return () => {};
  const docPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  return onSnapshot(
    userRef,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const data = snap.data() as Partial<AppUserProfile>;
      const normalizedEmail = (data.email || '').toLowerCase();
      const role: UserRole =
        normalizedEmail === BOOTSTRAPPED_ADMIN_EMAIL
          ? 'admin'
          : data.role === 'admin'
            ? 'admin'
            : 'user';
      const status: UserStatus =
        normalizedEmail === BOOTSTRAPPED_ADMIN_EMAIL
          ? 'active'
          : data.status === 'inactive'
            ? 'inactive'
            : 'active';

      onData({
        uid: data.uid || uid,
        displayName: data.displayName || 'Pengguna',
        email: data.email || '',
        photoURL: data.photoURL,
        role,
        status,
        unitKerja: data.unitKerja,
        jabatan: data.jabatan,
        createdAt: data.createdAt || null,
        lastLoginAt: data.lastLoginAt || null,
        updatedAt: data.updatedAt || null,
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, docPath);
    }
  );
}

export async function fetchAllUsers(): Promise<AppUserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const list: AppUserProfile[] = snap.docs.map((d) => {
      const data = d.data() as Partial<AppUserProfile>;
      const normalizedEmail = (data.email || '').toLowerCase();
      const role: UserRole =
        normalizedEmail === BOOTSTRAPPED_ADMIN_EMAIL
          ? 'admin'
          : data.role === 'admin'
            ? 'admin'
            : 'user';
      const status: UserStatus =
        normalizedEmail === BOOTSTRAPPED_ADMIN_EMAIL
          ? 'active'
          : data.status === 'inactive'
            ? 'inactive'
            : 'active';
      return {
        uid: data.uid || d.id,
        displayName: data.displayName || 'Pengguna',
        email: data.email || '',
        photoURL: data.photoURL,
        role,
        status,
        unitKerja: data.unitKerja || '',
        jabatan: data.jabatan || '',
        createdAt: data.createdAt || null,
        lastLoginAt: data.lastLoginAt || null,
        updatedAt: data.updatedAt || null,
      };
    });

    return list.sort((a, b) => {
      if (a.role !== b.role) return a.role === 'admin' ? -1 : 1;
      return a.displayName.localeCompare(b.displayName, 'id');
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllInvites(): Promise<AppUserInvite[]> {
  const path = 'userInvites';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const list: AppUserInvite[] = snap.docs.map((d) => {
      const data = d.data() as Partial<AppUserInvite>;
      return {
        id: d.id,
        email: data.email || '',
        role: data.role === 'admin' ? 'admin' : 'user',
        unitKerja: data.unitKerja || '',
        jabatan: data.jabatan || '',
        invitedByUid: data.invitedByUid || '',
        invitedByEmail: data.invitedByEmail || '',
        createdAt: data.createdAt || null,
        updatedAt: data.updatedAt || null,
      };
    });
    return list.sort((a, b) => a.email.localeCompare(b.email, 'id'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateUserByAdmin(
  targetUid: string,
  updates: {
    displayName: string;
    role: UserRole;
    status: UserStatus;
    unitKerja: string;
    jabatan: string;
  }
): Promise<void> {
  if (!VALID_ID_REGEX.test(targetUid)) {
    throw new Error('UID pengguna tidak valid.');
  }
  const cleanName = updates.displayName.trim().slice(0, MAX_DISPLAY_NAME);
  if (!cleanName) {
    throw new Error('Nama tampilan tidak boleh kosong.');
  }

  const docPath = `users/${targetUid}`;
  const payload: Record<string, unknown> = {
    displayName: cleanName,
    role: updates.role,
    status: updates.status,
    unitKerja: updates.unitKerja.trim().slice(0, MAX_UNIT_KERJA),
    jabatan: updates.jabatan.trim().slice(0, MAX_JABATAN),
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, 'users', targetUid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteUserByAdmin(targetUid: string): Promise<void> {
  if (!VALID_ID_REGEX.test(targetUid)) {
    throw new Error('UID pengguna tidak valid.');
  }
  const docPath = `users/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'users', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function upsertInviteByAdmin(
  input: {
    email: string;
    role: UserRole;
    unitKerja: string;
    jabatan: string;
  },
  adminUser: { uid: string; email: string }
): Promise<void> {
  const cleanEmail = input.email.trim().toLowerCase().slice(0, MAX_EMAIL);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length < 3) {
    throw new Error('Format alamat email Google tidak valid.');
  }

  const inviteId = await computeEmailInviteId(cleanEmail);
  const docPath = `userInvites/${inviteId}`;
  const inviteRef = doc(db, 'userInvites', inviteId);

  let alreadyExists = false;
  try {
    const snap = await getDoc(inviteRef);
    alreadyExists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  const cleanUnitKerja = input.unitKerja.trim().slice(0, MAX_UNIT_KERJA);
  const cleanJabatan = input.jabatan.trim().slice(0, MAX_JABATAN);

  if (alreadyExists) {
    try {
      await updateDoc(inviteRef, {
        role: input.role,
        unitKerja: cleanUnitKerja,
        jabatan: cleanJabatan,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  } else {
    try {
      await setDoc(inviteRef, {
        email: cleanEmail,
        role: input.role,
        unitKerja: cleanUnitKerja,
        jabatan: cleanJabatan,
        invitedByUid: adminUser.uid,
        invitedByEmail: adminUser.email.trim().toLowerCase().slice(0, MAX_EMAIL),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
  }
}

export async function deleteInviteByAdmin(inviteId: string): Promise<void> {
  if (!VALID_ID_REGEX.test(inviteId)) {
    throw new Error('ID undangan tidak valid.');
  }
  const docPath = `userInvites/${inviteId}`;
  try {
    await deleteDoc(doc(db, 'userInvites', inviteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
