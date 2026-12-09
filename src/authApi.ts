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
  isEnvManaged?: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

export interface AuthStatusResponse {
  needsSetup: boolean;
  envConfigured: boolean;
}

// Keep the Bearer session token strictly in memory (never localStorage/sessionStorage).
let memoryToken: string | null = null;

export function hasSessionToken(): boolean {
  return Boolean(memoryToken);
}

export function clearSessionToken(): void {
  memoryToken = null;
}

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  requireToken = true
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (requireToken && memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  let data: unknown = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    if (response.status === 401) {
      memoryToken = null;
    }
    const errMsg =
      typeof data === 'object' &&
      data !== null &&
      'error' in data &&
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Permintaan gagal (status ${response.status}).`;
    throw new Error(errMsg);
  }

  return data as T;
}

export async function getAuthStatus(): Promise<AuthStatusResponse> {
  return apiRequest<AuthStatusResponse>('/api/auth/status', { method: 'GET' }, false);
}

export async function setupInitialAdmin(input: {
  username: string;
  displayName: string;
  password: string;
  unitKerja?: string;
  jabatan?: string;
}): Promise<AppUserProfile> {
  const res = await apiRequest<{ token: string; user: AppUserProfile }>(
    '/api/auth/setup-admin',
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
    false
  );
  memoryToken = res.token;
  return res.user;
}

export async function loginWithCredentials(
  username: string,
  password: string
): Promise<AppUserProfile> {
  const res = await apiRequest<{ token: string; user: AppUserProfile }>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    },
    false
  );
  memoryToken = res.token;
  return res.user;
}

export async function fetchCurrentUser(): Promise<AppUserProfile | null> {
  if (!memoryToken) return null;
  try {
    const res = await apiRequest<{ user: AppUserProfile }>('/api/auth/me', {
      method: 'GET',
    });
    return res.user;
  } catch {
    memoryToken = null;
    return null;
  }
}

export async function logoutFromApp(): Promise<void> {
  if (memoryToken) {
    try {
      await apiRequest<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore logout network error and clear memory token locally
    }
  }
  memoryToken = null;
}

export async function changeOwnPassword(
  currentPassword: string,
  newPassword: string
): Promise<AppUserProfile> {
  const res = await apiRequest<{ token: string; user: AppUserProfile }>(
    '/api/auth/change-password',
    {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }
  );
  if (res.token) {
    memoryToken = res.token;
  }
  return res.user;
}

export async function fetchAllUsers(): Promise<AppUserProfile[]> {
  const res = await apiRequest<{ users: AppUserProfile[] }>('/api/users', {
    method: 'GET',
  });
  return res.users;
}

export async function createUserByAdmin(input: {
  username: string;
  password: string;
  displayName: string;
  role: UserRole;
  unitKerja: string;
  jabatan: string;
}): Promise<AppUserProfile> {
  const res = await apiRequest<{ user: AppUserProfile }>('/api/users', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.user;
}

export async function updateUserByAdmin(
  targetUid: string,
  updates: {
    displayName: string;
    role: UserRole;
    status: UserStatus;
    unitKerja: string;
    jabatan: string;
    newPassword?: string;
  }
): Promise<AppUserProfile> {
  const res = await apiRequest<{ user: AppUserProfile; token?: string }>(
    `/api/users/${encodeURIComponent(targetUid)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }
  );
  if (res.token) {
    memoryToken = res.token;
  }
  return res.user;
}

export async function deleteUserByAdmin(targetUid: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(
    `/api/users/${encodeURIComponent(targetUid)}`,
    { method: 'DELETE' }
  );
}
