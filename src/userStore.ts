export type UserRole = 'admin' | 'user';
export type UserStatus = 'active' | 'inactive';

export interface AppUserProfile {
  uid: string;
  username: string;
  displayName: string;
  role: UserRole;
  status: UserStatus;
  unitKerja: string;
  jabatan: string;
  isRootAdmin: boolean;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_USERS_KEY = 'sip_ikk_users_v1';
const STORAGE_ACTIVE_USER_KEY = 'sip_ikk_active_user_id_v1';

export const DEFAULT_ADMIN_USER: AppUserProfile = {
  uid: 'usr_admin_utama',
  username: 'admin',
  displayName: 'Administrator SIP-IKK',
  role: 'admin',
  status: 'active',
  unitKerja: 'Dinas Kesehatan Kabupaten Serang',
  jabatan: 'Administrator Sistem',
  isRootAdmin: true,
  createdAt: '2025-01-01T00:00:00.000Z',
  updatedAt: '2025-01-01T00:00:00.000Z',
};

export function loadStoredUsers(): AppUserProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_USERS_KEY);
    if (!raw) {
      return [DEFAULT_ADMIN_USER];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [DEFAULT_ADMIN_USER];
    }
    const valid = parsed.filter(
      (item): item is AppUserProfile =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.uid === 'string' &&
        typeof item.username === 'string' &&
        typeof item.displayName === 'string'
    );
    if (valid.length === 0) {
      return [DEFAULT_ADMIN_USER];
    }
    // Ensure root admin always exists and remains active admin
    const hasRoot = valid.some((u) => u.isRootAdmin);
    if (!hasRoot) {
      return [DEFAULT_ADMIN_USER, ...valid];
    }
    return valid.map((u) =>
      u.isRootAdmin ? { ...u, role: 'admin', status: 'active' } : u
    );
  } catch {
    return [DEFAULT_ADMIN_USER];
  }
}

export function saveStoredUsers(users: AppUserProfile[]): void {
  try {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore storage errors
  }
}

export function loadActiveUserId(users: AppUserProfile[]): string {
  try {
    const saved = localStorage.getItem(STORAGE_ACTIVE_USER_KEY);
    if (saved) {
      const found = users.find((u) => u.uid === saved && u.status === 'active');
      if (found) return found.uid;
    }
  } catch {
    // ignore
  }
  const root = users.find((u) => u.isRootAdmin && u.status === 'active');
  return root ? root.uid : users[0]?.uid || DEFAULT_ADMIN_USER.uid;
}

export function saveActiveUserId(uid: string): void {
  try {
    localStorage.setItem(STORAGE_ACTIVE_USER_KEY, uid);
  } catch {
    // ignore
  }
}
