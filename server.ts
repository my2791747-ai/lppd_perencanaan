import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, '.data');
const USERS_FILE = path.join(DATA_DIR, 'sip_ikk_users.json');

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const ENV_ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || '').trim();
const ENV_ADMIN_USERNAME =
  (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase() || 'admin';

const USERNAME_REGEX = /^[a-z0-9._-]{3,64}$/;
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

type UserRole = 'admin' | 'user';
type UserStatus = 'active' | 'inactive';

interface StoredUser {
  uid: string;
  username: string;
  displayName: string;
  role: UserRole;
  status: UserStatus;
  unitKerja: string;
  jabatan: string;
  passwordHash: string;
  isRootAdmin: boolean;
  tokenVersion: number;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

interface PublicUserProfile {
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

interface SessionPayload {
  uid: string;
  ver: number;
  iat: number;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  authUser?: StoredUser;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function readUsersStore(): StoredUser[] {
  ensureDataDir();
  if (!fs.existsSync(USERS_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StoredUser =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.uid === 'string' &&
        typeof item.username === 'string'
    );
  } catch {
    return [];
  }
}

function writeUsersStore(users: StoredUser[]): void {
  ensureDataDir();
  const tempFile = `${USERS_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(users, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  });
  fs.renameSync(tempFile, USERS_FILE);
}

function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith('scrypt$')) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const salt = parts[1];
  const expectedHex = parts[2];
  if (!salt || !expectedHex) return false;
  try {
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (expectedBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, derivedBuf);
  } catch {
    return false;
  }
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function signSessionToken(user: StoredUser): string {
  const now = Date.now();
  const payload: SessionPayload = {
    uid: user.uid,
    ver: user.tokenVersion,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as Partial<SessionPayload>;
    if (
      typeof parsed.uid !== 'string' ||
      typeof parsed.ver !== 'number' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (parsed.exp <= Date.now()) return null;
    return {
      uid: parsed.uid,
      ver: parsed.ver,
      iat: typeof parsed.iat === 'number' ? parsed.iat : 0,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

function toPublicUser(user: StoredUser): PublicUserProfile {
  const isEnvManaged =
    Boolean(ENV_ADMIN_PASSWORD) && user.username === ENV_ADMIN_USERNAME;
  return {
    uid: user.uid,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    status: user.status,
    unitKerja: user.unitKerja,
    jabatan: user.jabatan,
    isRootAdmin: user.isRootAdmin,
    isEnvManaged,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    lastLoginAt: user.lastLoginAt,
  };
}

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isValidUsername(username: string): boolean {
  return USERNAME_REGEX.test(username);
}

function isEnvAdminActive(): boolean {
  return Boolean(ENV_ADMIN_PASSWORD) && isValidUsername(ENV_ADMIN_USERNAME);
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Sesi tidak valid atau sudah berakhir. Silakan masuk kembali.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Sesi login telah kedaluwarsa. Silakan masuk kembali.' });
    return;
  }

  const users = readUsersStore();
  const found = users.find((u) => u.uid === payload.uid);
  if (!found || found.tokenVersion !== payload.ver) {
    res.status(401).json({ error: 'Sesi tidak valid. Silakan masuk kembali.' });
    return;
  }
  if (found.status !== 'active') {
    res.status(403).json({
      error: 'Akun Anda berstatus nonaktif. Hubungi Administrator SIP-IKK.',
    });
    return;
  }

  req.authUser = found;
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.authUser || req.authUser.role !== 'admin') {
    res.status(403).json({ error: 'Akses ditolak. Hanya Administrator yang dapat mengakses menu ini.' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Auth status (checks whether first-run Admin claim is needed)
  app.get('/api/auth/status', (_req: Request, res: Response) => {
    const users = readUsersStore();
    const hasAdmin = users.some((u) => u.role === 'admin' && u.status === 'active');
    const envConfigured = isEnvAdminActive();
    res.json({
      needsSetup: !envConfigured && !hasAdmin,
      envConfigured,
    });
  });

  // One-time first-run Admin setup (locks itself permanently once an admin exists or env admin is set)
  app.post('/api/auth/setup-admin', (req: Request, res: Response) => {
    if (isEnvAdminActive()) {
      res.status(409).json({
        error: 'Akun Administrator sudah dikonfigurasi melalui pengaturan lingkungan server.',
      });
      return;
    }

    const users = readUsersStore();
    if (users.some((u) => u.role === 'admin')) {
      res.status(409).json({
        error: 'Akun Administrator utama sudah terdaftar. Silakan masuk menggunakan username dan password.',
      });
      return;
    }

    const rawUsername = sanitizeText(req.body?.username, 64).toLowerCase();
    const username = rawUsername || 'admin';
    if (!isValidUsername(username)) {
      res.status(400).json({
        error: 'Username minimal 3 karakter dan hanya boleh huruf kecil, angka, titik (.), garis bawah (_), atau tanda hubung (-).',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password minimal 6 karakter dan maksimal 128 karakter.' });
      return;
    }

    const displayName =
      sanitizeText(req.body?.displayName, 120) || 'Administrator SIP-IKK';
    const unitKerja =
      sanitizeText(req.body?.unitKerja, 120) || 'Dinas Kesehatan Kabupaten Serang';
    const jabatan = sanitizeText(req.body?.jabatan, 120) || 'Administrator Sistem';

    const now = new Date().toISOString();
    const newAdmin: StoredUser = {
      uid: `usr_${crypto.randomUUID().replace(/-/g, '')}`,
      username,
      displayName,
      role: 'admin',
      status: 'active',
      unitKerja,
      jabatan,
      passwordHash: hashPasswordScrypt(password),
      isRootAdmin: true,
      tokenVersion: 1,
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    };

    writeUsersStore([...users, newAdmin]);
    const token = signSessionToken(newAdmin);
    res.status(201).json({
      token,
      user: toPublicUser(newAdmin),
    });
  });

  // Username + Password Login
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const username = sanitizeText(req.body?.username, 64).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!username || !password) {
      res.status(400).json({ error: 'Username dan password wajib diisi.' });
      return;
    }

    const users = readUsersStore();
    const now = new Date().toISOString();

    // If environment admin credentials are set, they strictly govern/override that username
    if (isEnvAdminActive() && username === ENV_ADMIN_USERNAME) {
      if (!timingSafeCompareStrings(password, ENV_ADMIN_PASSWORD)) {
        res.status(401).json({ error: 'Username atau password salah.' });
        return;
      }

      const existingIdx = users.findIndex((u) => u.username === ENV_ADMIN_USERNAME);
      let envAdmin: StoredUser;
      if (existingIdx >= 0) {
        envAdmin = {
          ...users[existingIdx],
          role: 'admin',
          status: 'active',
          isRootAdmin: true,
          lastLoginAt: now,
          updatedAt: now,
        };
        users[existingIdx] = envAdmin;
      } else {
        envAdmin = {
          uid: `usr_${crypto.randomUUID().replace(/-/g, '')}`,
          username: ENV_ADMIN_USERNAME,
          displayName: 'Administrator SIP-IKK',
          role: 'admin',
          status: 'active',
          unitKerja: 'Dinas Kesehatan Kabupaten Serang',
          jabatan: 'Administrator Sistem',
          passwordHash: 'env-managed',
          isRootAdmin: true,
          tokenVersion: 1,
          createdAt: now,
          updatedAt: now,
          lastLoginAt: now,
        };
        users.push(envAdmin);
      }

      writeUsersStore(users);
      const token = signSessionToken(envAdmin);
      res.json({ token, user: toPublicUser(envAdmin) });
      return;
    }

    const idx = users.findIndex((u) => u.username === username);
    if (idx < 0) {
      res.status(401).json({ error: 'Username atau password salah.' });
      return;
    }

    const target = users[idx];
    if (!verifyPasswordScrypt(password, target.passwordHash)) {
      res.status(401).json({ error: 'Username atau password salah.' });
      return;
    }

    if (target.status !== 'active') {
      res.status(403).json({
        error: 'Akun Anda saat ini berstatus nonaktif. Silakan hubungi Administrator SIP-IKK.',
      });
      return;
    }

    const updatedUser: StoredUser = {
      ...target,
      lastLoginAt: now,
    };
    users[idx] = updatedUser;
    writeUsersStore(users);

    const token = signSessionToken(updatedUser);
    res.json({ token, user: toPublicUser(updatedUser) });
  });

  // Current authenticated user profile
  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({ user: toPublicUser(req.authUser!) });
  });

  // Logout (invalidates issued tokens for this user)
  app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const authUser = req.authUser!;
    const users = readUsersStore();
    const idx = users.findIndex((u) => u.uid === authUser.uid);
    if (idx >= 0) {
      users[idx] = {
        ...users[idx],
        tokenVersion: users[idx].tokenVersion + 1,
        updatedAt: new Date().toISOString(),
      };
      writeUsersStore(users);
    }
    res.json({ ok: true });
  });

  // Change own password
  app.post(
    '/api/auth/change-password',
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const authUser = req.authUser!;
      if (isEnvAdminActive() && authUser.username === ENV_ADMIN_USERNAME) {
        res.status(400).json({
          error: 'Password akun Administrator utama dikelola melalui variabel lingkungan server.',
        });
        return;
      }

      const currentPassword =
        typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
      const newPassword =
        typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

      if (!currentPassword || !newPassword) {
        res.status(400).json({ error: 'Password saat ini dan password baru wajib diisi.' });
        return;
      }
      if (newPassword.length < 6 || newPassword.length > 128) {
        res.status(400).json({
          error: 'Password baru minimal 6 karakter dan maksimal 128 karakter.',
        });
        return;
      }
      if (!verifyPasswordScrypt(currentPassword, authUser.passwordHash)) {
        res.status(400).json({ error: 'Password saat ini tidak sesuai.' });
        return;
      }

      const users = readUsersStore();
      const idx = users.findIndex((u) => u.uid === authUser.uid);
      if (idx < 0) {
        res.status(404).json({ error: 'Akun pengguna tidak ditemukan.' });
        return;
      }

      const now = new Date().toISOString();
      const updatedUser: StoredUser = {
        ...users[idx],
        passwordHash: hashPasswordScrypt(newPassword),
        tokenVersion: users[idx].tokenVersion + 1,
        updatedAt: now,
      };
      users[idx] = updatedUser;
      writeUsersStore(users);

      const newToken = signSessionToken(updatedUser);
      res.json({
        token: newToken,
        user: toPublicUser(updatedUser),
      });
    }
  );

  // ADMIN USER MANAGEMENT ROUTES
  app.get(
    '/api/users',
    requireAuth,
    requireAdmin,
    (_req: AuthenticatedRequest, res: Response) => {
      const users = readUsersStore()
        .map(toPublicUser)
        .sort((a, b) => {
          if (a.role !== b.role) return a.role === 'admin' ? -1 : 1;
          return a.displayName.localeCompare(b.displayName, 'id');
        });
      res.json({ users });
    }
  );

  app.post(
    '/api/users',
    requireAuth,
    requireAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const username = sanitizeText(req.body?.username, 64).toLowerCase();
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const displayName = sanitizeText(req.body?.displayName, 120);
      const role: UserRole = req.body?.role === 'admin' ? 'admin' : 'user';
      const unitKerja = sanitizeText(req.body?.unitKerja, 120);
      const jabatan = sanitizeText(req.body?.jabatan, 120);

      if (!isValidUsername(username)) {
        res.status(400).json({
          error: 'Username minimal 3 karakter dan hanya boleh huruf kecil, angka, titik (.), garis bawah (_), atau tanda hubung (-).',
        });
        return;
      }
      if (password.length < 6 || password.length > 128) {
        res.status(400).json({
          error: 'Password awal minimal 6 karakter dan maksimal 128 karakter.',
        });
        return;
      }
      if (!displayName) {
        res.status(400).json({ error: 'Nama tampilan tidak boleh kosong.' });
        return;
      }

      const users = readUsersStore();
      if (
        users.some((u) => u.username === username) ||
        (isEnvAdminActive() && username === ENV_ADMIN_USERNAME)
      ) {
        res.status(409).json({ error: `Username "${username}" sudah terdaftar.` });
        return;
      }

      const now = new Date().toISOString();
      const created: StoredUser = {
        uid: `usr_${crypto.randomUUID().replace(/-/g, '')}`,
        username,
        displayName,
        role,
        status: 'active',
        unitKerja,
        jabatan,
        passwordHash: hashPasswordScrypt(password),
        isRootAdmin: false,
        tokenVersion: 1,
        createdAt: now,
        updatedAt: now,
        lastLoginAt: null,
      };

      writeUsersStore([...users, created]);
      res.status(201).json({ user: toPublicUser(created) });
    }
  );

  app.patch(
    '/api/users/:uid',
    requireAuth,
    requireAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const targetUid = sanitizeText(req.params.uid, 128);
      const actor = req.authUser!;
      const users = readUsersStore();
      const idx = users.findIndex((u) => u.uid === targetUid);
      if (idx < 0) {
        res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
        return;
      }

      const target = users[idx];
      const displayName = sanitizeText(req.body?.displayName, 120);
      if (!displayName) {
        res.status(400).json({ error: 'Nama tampilan tidak boleh kosong.' });
        return;
      }

      const nextRole: UserRole = req.body?.role === 'admin' ? 'admin' : 'user';
      const nextStatus: UserStatus =
        req.body?.status === 'inactive' ? 'inactive' : 'active';
      const unitKerja = sanitizeText(req.body?.unitKerja, 120);
      const jabatan = sanitizeText(req.body?.jabatan, 120);
      const newPassword =
        typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

      const isSelf = target.uid === actor.uid;
      if ((isSelf || target.isRootAdmin) && (nextRole !== 'admin' || nextStatus !== 'active')) {
        res.status(400).json({
          error: 'Akun Administrator utama atau sesi Anda sendiri tidak dapat diturunkan ke User maupun dinonaktifkan.',
        });
        return;
      }

      if (newPassword.length > 0 && (newPassword.length < 6 || newPassword.length > 128)) {
        res.status(400).json({
          error: 'Password baru minimal 6 karakter dan maksimal 128 karakter.',
        });
        return;
      }

      if (
        newPassword.length > 0 &&
        isEnvAdminActive() &&
        target.username === ENV_ADMIN_USERNAME
      ) {
        res.status(400).json({
          error: 'Password akun ini dikelola melalui variabel lingkungan server.',
        });
        return;
      }

      const shouldBumpToken =
        newPassword.length > 0 ||
        nextRole !== target.role ||
        nextStatus !== target.status;

      const updated: StoredUser = {
        ...target,
        displayName,
        role: nextRole,
        status: nextStatus,
        unitKerja,
        jabatan,
        passwordHash:
          newPassword.length > 0 ? hashPasswordScrypt(newPassword) : target.passwordHash,
        tokenVersion: shouldBumpToken ? target.tokenVersion + 1 : target.tokenVersion,
        updatedAt: new Date().toISOString(),
      };

      users[idx] = updated;
      writeUsersStore(users);

      // If admin updated their own profile (e.g., changed own password), return refreshed token
      const refreshedToken =
        isSelf && shouldBumpToken ? signSessionToken(updated) : undefined;
      res.json({
        user: toPublicUser(updated),
        token: refreshedToken,
      });
    }
  );

  app.delete(
    '/api/users/:uid',
    requireAuth,
    requireAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const targetUid = sanitizeText(req.params.uid, 128);
      const actor = req.authUser!;
      const users = readUsersStore();
      const target = users.find((u) => u.uid === targetUid);
      if (!target) {
        res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
        return;
      }
      if (target.uid === actor.uid || target.isRootAdmin) {
        res.status(400).json({
          error: 'Akun Administrator utama atau akun Anda sendiri tidak dapat dihapus.',
        });
        return;
      }

      writeUsersStore(users.filter((u) => u.uid !== targetUid));
      res.json({ ok: true });
    }
  );

  // Unknown API routes return 404 JSON
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SIP-IKK server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
