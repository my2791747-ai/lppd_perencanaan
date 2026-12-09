import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Edit2,
  Eye,
  EyeOff,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  User as UserIcon,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from 'lucide-react';
import {
  type AppUserProfile,
  createUserByAdmin,
  deleteUserByAdmin,
  fetchAllUsers,
  updateUserByAdmin,
  type UserRole,
  type UserStatus,
} from '../authApi';

interface UserManagementViewProps {
  currentUser: AppUserProfile;
  onShowToast: (msg: string) => void;
}

type RoleFilter = 'all' | UserRole;
type StatusFilter = 'all' | UserStatus;

function formatTimestamp(iso?: string | null): string {
  if (!iso) return '—';
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return '—';
  }
}

export function UserManagementView({
  currentUser,
  onShowToast,
}: UserManagementViewProps) {
  const [users, setUsers] = useState<AppUserProfile[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // Create new user modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createUsername, setCreateUsername] = useState('');
  const [createPassword, setCreatePassword] = useState('');
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const [createDisplayName, setCreateDisplayName] = useState('');
  const [createRole, setCreateRole] = useState<UserRole>('user');
  const [createUnitKerja, setCreateUnitKerja] = useState('');
  const [createJabatan, setCreateJabatan] = useState('');
  const [savingCreate, setSavingCreate] = useState(false);
  const [createError, setCreateError] = useState('');

  // Edit existing user modal
  const [editingUser, setEditingUser] = useState<AppUserProfile | null>(null);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('user');
  const [editStatus, setEditStatus] = useState<UserStatus>('active');
  const [editUnitKerja, setEditUnitKerja] = useState('');
  const [editJabatan, setEditJabatan] = useState('');
  const [editNewPassword, setEditNewPassword] = useState('');
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<AppUserProfile | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const userList = await fetchAllUsers();
      setUsers(userList);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Gagal memuat daftar pengguna.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const stats = useMemo(() => {
    const adminCount = users.filter((u) => u.role === 'admin').length;
    const userCount = users.filter((u) => u.role === 'user').length;
    const activeCount = users.filter((u) => u.status === 'active').length;
    return {
      total: users.length,
      adminCount,
      userCount,
      activeCount,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        (u.unitKerja || '').toLowerCase().includes(q) ||
        (u.jabatan || '').toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  const openCreateModal = () => {
    setCreateUsername('');
    setCreatePassword('');
    setShowCreatePassword(false);
    setCreateDisplayName('');
    setCreateRole('user');
    setCreateUnitKerja('');
    setCreateJabatan('');
    setCreateError('');
    setCreateModalOpen(true);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');

    const cleanUsername = createUsername.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,64}$/.test(cleanUsername)) {
      setCreateError(
        'Username minimal 3 karakter dan hanya boleh huruf kecil, angka, titik (.), garis bawah (_), atau tanda hubung (-).'
      );
      return;
    }
    if (createPassword.length < 6) {
      setCreateError('Password awal minimal 6 karakter.');
      return;
    }
    if (!createDisplayName.trim()) {
      setCreateError('Nama tampilan tidak boleh kosong.');
      return;
    }

    setSavingCreate(true);
    try {
      await createUserByAdmin({
        username: cleanUsername,
        password: createPassword,
        displayName: createDisplayName.trim(),
        role: createRole,
        unitKerja: createUnitKerja.trim(),
        jabatan: createJabatan.trim(),
      });
      onShowToast(
        `Akun @${cleanUsername} (${createRole === 'admin' ? 'Admin' : 'User'}) berhasil dibuat.`
      );
      setCreateModalOpen(false);
      await loadData();
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : 'Gagal membuat akun pengguna baru.'
      );
    } finally {
      setSavingCreate(false);
    }
  };

  const openEditModal = (u: AppUserProfile) => {
    setEditingUser(u);
    setEditDisplayName(u.displayName);
    setEditRole(u.role);
    setEditStatus(u.status);
    setEditUnitKerja(u.unitKerja || '');
    setEditJabatan(u.jabatan || '');
    setEditNewPassword('');
    setShowEditPassword(false);
    setEditError('');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setEditError('');

    const isSelf = editingUser.uid === currentUser.uid;
    const isRootAdmin = editingUser.isRootAdmin;

    if ((isSelf || isRootAdmin) && (editRole !== 'admin' || editStatus !== 'active')) {
      setEditError(
        'Akun Administrator utama atau sesi Anda sendiri tidak dapat diturunkan ke User maupun dinonaktifkan.'
      );
      return;
    }

    if (editNewPassword.length > 0 && editNewPassword.length < 6) {
      setEditError('Password baru minimal 6 karakter.');
      return;
    }

    setSavingEdit(true);
    try {
      await updateUserByAdmin(editingUser.uid, {
        displayName: editDisplayName.trim(),
        role: editRole,
        status: editStatus,
        unitKerja: editUnitKerja.trim(),
        jabatan: editJabatan.trim(),
        ...(editNewPassword.length > 0 ? { newPassword: editNewPassword } : {}),
      });
      onShowToast(`Data pengguna ${editDisplayName.trim()} berhasil diperbarui.`);
      setEditingUser(null);
      await loadData();
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : 'Gagal memperbarui data pengguna.'
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleQuickRoleToggle = async (u: AppUserProfile) => {
    const isSelf = u.uid === currentUser.uid;
    if (isSelf || u.isRootAdmin) return;

    const nextRole: UserRole = u.role === 'admin' ? 'user' : 'admin';
    try {
      await updateUserByAdmin(u.uid, {
        displayName: u.displayName,
        role: nextRole,
        status: u.status,
        unitKerja: u.unitKerja || '',
        jabatan: u.jabatan || '',
      });
      onShowToast(
        `Peran ${u.displayName} diubah menjadi ${nextRole === 'admin' ? 'Admin' : 'User'}.`
      );
      await loadData();
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Gagal mengubah peran pengguna.');
    }
  };

  const handleQuickStatusToggle = async (u: AppUserProfile) => {
    const isSelf = u.uid === currentUser.uid;
    if (isSelf || u.isRootAdmin) return;

    const nextStatus: UserStatus = u.status === 'active' ? 'inactive' : 'active';
    try {
      await updateUserByAdmin(u.uid, {
        displayName: u.displayName,
        role: u.role,
        status: nextStatus,
        unitKerja: u.unitKerja || '',
        jabatan: u.jabatan || '',
      });
      onShowToast(
        `Akun ${u.displayName} ${nextStatus === 'active' ? 'diaktifkan' : 'dinonaktifkan'}.`
      );
      await loadData();
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Gagal mengubah status pengguna.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteUserByAdmin(deleteTarget.uid);
      onShowToast(`Akun ${deleteTarget.displayName} (@${deleteTarget.username}) dihapus.`);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Gagal menghapus pengguna.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="rounded-lg border border-sky-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-900">
              Manajemen User (Admin &amp; User)
            </h1>
            <p className="mt-0.5 text-xs text-slate-600">
              Buat dan kelola akun login menggunakan username dan password untuk peran Admin maupun User (Operator), serta atur reset password dan status keaktifan akun.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50 whitespace-nowrap disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Muat Ulang
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 whitespace-nowrap"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Tambah User Baru
            </button>
          </div>
        </div>

        {/* Single-Elevation Stat Strip */}
        <div className="mt-4 grid grid-cols-2 divide-y divide-sky-200 rounded border border-sky-200 bg-sky-50 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="px-4 py-2.5">
            <div className="text-[11px] font-medium text-slate-500">Total Akun Terdaftar</div>
            <div className="mt-0.5 font-mono-num text-lg font-bold text-slate-900">
              {stats.total}
            </div>
          </div>
          <div className="px-4 py-2.5">
            <div className="text-[11px] font-medium text-slate-500">Administrator (Admin)</div>
            <div className="mt-0.5 font-mono-num text-lg font-bold text-sky-700">
              {stats.adminCount}
            </div>
          </div>
          <div className="px-4 py-2.5">
            <div className="text-[11px] font-medium text-slate-500">Operator (User)</div>
            <div className="mt-0.5 font-mono-num text-lg font-bold text-slate-800">
              {stats.userCount}
            </div>
          </div>
          <div className="px-4 py-2.5">
            <div className="text-[11px] font-medium text-slate-500">Akun Aktif</div>
            <div className="mt-0.5 font-mono-num text-lg font-bold text-emerald-700">
              {stats.activeCount}
            </div>
          </div>
        </div>
      </div>

      {/* Role Permissions Reference Strip */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-sky-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-900">
            <Shield className="h-4 w-4 text-sky-600" />
            <span>Hak Akses Admin</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Mengelola seluruh 14 modul laporan IKK, pengaturan Kop &amp; Tanda Tangan, ekspor CSV/PDF, serta menambah, mengedit, mereset password, dan menonaktifkan akun Admin atau User.
          </p>
        </div>
        <div className="rounded-lg border border-sky-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <UserIcon className="h-4 w-4 text-slate-600" />
            <span>Hak Akses User (Operator)</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Mengakses pratinjau laporan, input/kelola data fasyankes, ringkasan capaian, Kop &amp; Tanda Tangan, serta cetak PDF/CSV tanpa akses Manajemen User.
          </p>
        </div>
      </div>

      {loadError && (
        <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {loadError}
        </div>
      )}

      {/* Registered Users Table */}
      <div className="rounded-lg border border-sky-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-sky-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, username, unit kerja, jabatan..."
              className="w-full rounded border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as RoleFilter)}
              aria-label="Filter Peran"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-sky-500 focus:outline-none"
            >
              <option value="all">Semua Peran</option>
              <option value="admin">Admin</option>
              <option value="user">User</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              aria-label="Filter Status"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-sky-500 focus:outline-none"
            >
              <option value="all">Semua Status</option>
              <option value="active">Aktif</option>
              <option value="inactive">Nonaktif</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-sky-200 bg-sky-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <th className="px-4 py-2.5">Pengguna</th>
                <th className="px-4 py-2.5">Unit Kerja &amp; Jabatan</th>
                <th className="px-4 py-2.5">Peran</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Login Terakhir</th>
                <th className="px-4 py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-200">
              {loading && (
                <>
                  {[1, 2, 3].map((row) => (
                    <tr key={row} className="animate-pulse">
                      <td className="px-4 py-3">
                        <div className="h-3.5 w-32 rounded bg-slate-200" />
                        <div className="mt-1 h-2.5 w-24 rounded bg-sky-100/60" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-3 w-28 rounded bg-sky-100/60" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-5 w-14 rounded bg-sky-100/60" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-5 w-14 rounded bg-sky-100/60" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-3 w-24 rounded bg-sky-100/60" />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="ml-auto h-6 w-28 rounded bg-sky-100/60" />
                      </td>
                    </tr>
                  ))}
                </>
              )}

              {!loading && filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Tidak ada akun pengguna yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              )}

              {!loading &&
                filteredUsers.map((u) => {
                  const isSelf = u.uid === currentUser.uid;
                  const locked = isSelf || u.isRootAdmin;

                  return (
                    <tr key={u.uid} className="hover:bg-sky-50/80">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 items-center justify-center rounded border border-sky-200 bg-sky-100/80 text-[11px] font-bold text-sky-900 shrink-0">
                            {u.displayName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                              <span className="truncate">{u.displayName}</span>
                              {isSelf && (
                                <span className="rounded border border-sky-300 bg-sky-50 px-1 py-0 text-[10px] font-medium text-sky-800">
                                  Anda
                                </span>
                              )}
                              {u.isRootAdmin && (
                                <span className="rounded border border-slate-300 bg-slate-100 px-1 py-0 text-[10px] font-medium text-slate-700">
                                  Utama
                                </span>
                              )}
                            </div>
                            <div className="truncate font-mono-num text-[11px] text-slate-500">
                              @{u.username}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="text-slate-800">
                          {u.unitKerja ? (
                            u.unitKerja
                          ) : (
                            <span className="text-slate-400">Belum diatur</span>
                          )}
                        </div>
                        {u.jabatan && (
                          <div className="text-[11px] text-slate-500">{u.jabatan}</div>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold ${
                            u.role === 'admin'
                              ? 'border-sky-600 bg-sky-50 text-sky-900'
                              : 'border-slate-300 bg-white text-slate-700'
                          }`}
                        >
                          {u.role === 'admin' ? (
                            <Shield className="h-3 w-3 text-sky-600" />
                          ) : (
                            <UserIcon className="h-3 w-3 text-slate-500" />
                          )}
                          {u.role === 'admin' ? 'Admin' : 'User'}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold ${
                            u.status === 'active'
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                              : 'border-red-300 bg-red-50 text-red-800'
                          }`}
                        >
                          {u.status === 'active' ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-mono-num text-[11px] text-slate-600 whitespace-nowrap">
                        {formatTimestamp(u.lastLoginAt)}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            title="Edit Profil, Hak Akses & Reset Password"
                            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-sky-50 whitespace-nowrap"
                          >
                            <Edit2 className="h-3 w-3" />
                            Edit
                          </button>

                          {!locked && (
                            <>
                              <button
                                type="button"
                                onClick={() => void handleQuickRoleToggle(u)}
                                title={
                                  u.role === 'admin'
                                    ? 'Ubah menjadi User'
                                    : 'Jadikan Admin'
                                }
                                className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-sky-50 whitespace-nowrap"
                              >
                                <Shield className="h-3 w-3" />
                                {u.role === 'admin' ? 'Set User' : 'Set Admin'}
                              </button>

                              <button
                                type="button"
                                onClick={() => void handleQuickStatusToggle(u)}
                                title={
                                  u.status === 'active'
                                    ? 'Nonaktifkan Akun'
                                    : 'Aktifkan Akun'
                                }
                                className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                                  u.status === 'active'
                                    ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                                    : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                }`}
                              >
                                {u.status === 'active' ? (
                                  <>
                                    <UserX className="h-3 w-3" />
                                    Nonaktifkan
                                  </>
                                ) : (
                                  <>
                                    <UserCheck className="h-3 w-3" />
                                    Aktifkan
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => setDeleteTarget(u)}
                                title="Hapus Akun Pengguna"
                                className="inline-flex items-center rounded border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE NEW USER MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-sky-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-sky-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Tambah Akun User Baru
              </h3>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-sky-100/60 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3.5 p-5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Username Login
                </label>
                <input
                  type="text"
                  required
                  maxLength={64}
                  value={createUsername}
                  onChange={(e) => setCreateUsername(e.target.value.toLowerCase())}
                  placeholder="Contoh: puskesmas_ciruas"
                  className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs focus:border-sky-500 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Min. 3 karakter: huruf kecil, angka, titik (.), garis bawah (_), atau (-).
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Password Awal (min. 6 karakter)
                </label>
                <div className="relative">
                  <input
                    type={showCreatePassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    maxLength={128}
                    value={createPassword}
                    onChange={(e) => setCreatePassword(e.target.value)}
                    placeholder="Masukkan password awal"
                    className="w-full rounded border border-slate-300 px-3 py-1.5 pr-9 text-xs focus:border-sky-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCreatePassword((v) => !v)}
                    aria-label={showCreatePassword ? 'Sembunyikan password' : 'Lihat password'}
                    className="absolute right-2.5 top-1.5 text-slate-400 hover:text-sky-700"
                  >
                    {showCreatePassword ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Nama Tampilan
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={createDisplayName}
                  onChange={(e) => setCreateDisplayName(e.target.value)}
                  placeholder="Contoh: Operator Puskesmas Ciruas"
                  className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Tetapkan Peran (Role)
                </label>
                <select
                  value={createRole}
                  onChange={(e) => setCreateRole(e.target.value as UserRole)}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-sky-500 focus:outline-none"
                >
                  <option value="user">User (Operator Pelaporan IKK)</option>
                  <option value="admin">Admin (Pengelola Penuh &amp; Manajemen User)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Unit Kerja (Opsional)
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={createUnitKerja}
                    onChange={(e) => setCreateUnitKerja(e.target.value)}
                    placeholder="Puskesmas Anyer"
                    className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Jabatan (Opsional)
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={createJabatan}
                    onChange={(e) => setCreateJabatan(e.target.value)}
                    placeholder="Pengelola Data"
                    className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              {createError && (
                <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {createError}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-sky-100 pt-3">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="rounded border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingCreate}
                  className="inline-flex items-center gap-1.5 rounded bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
                >
                  <Check className="h-3.5 w-3.5" />
                  {savingCreate ? 'Menyimpan...' : 'Buat Akun'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-sky-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-sky-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Edit Pengguna
              </h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded p-1 text-slate-400 hover:bg-sky-100/60 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 p-5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Username
                </label>
                <input
                  type="text"
                  value={`@${editingUser.username}`}
                  disabled
                  className="w-full rounded border border-sky-200 bg-sky-100/60 px-3 py-1.5 font-mono-num text-xs text-slate-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Nama Tampilan
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={editDisplayName}
                  onChange={(e) => setEditDisplayName(e.target.value)}
                  className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Peran (Role)
                  </label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value as UserRole)}
                    disabled={
                      editingUser.uid === currentUser.uid || editingUser.isRootAdmin
                    }
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-sky-500 focus:outline-none disabled:bg-sky-100/60 disabled:text-slate-500"
                  >
                    <option value="user">User (Operator)</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Status Akun
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as UserStatus)}
                    disabled={
                      editingUser.uid === currentUser.uid || editingUser.isRootAdmin
                    }
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-sky-500 focus:outline-none disabled:bg-sky-100/60 disabled:text-slate-500"
                  >
                    <option value="active">Aktif</option>
                    <option value="inactive">Nonaktif</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Unit Kerja / Fasyankes
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={editUnitKerja}
                    onChange={(e) => setEditUnitKerja(e.target.value)}
                    placeholder="Contoh: Puskesmas Ciruas"
                    className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs focus:border-sky-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Jabatan
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={editJabatan}
                    onChange={(e) => setEditJabatan(e.target.value)}
                    placeholder="Contoh: Pengelola Program"
                    className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              {!editingUser.isEnvManaged && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Reset Password Baru (Opsional)
                  </label>
                  <div className="relative">
                    <input
                      type={showEditPassword ? 'text' : 'password'}
                      minLength={6}
                      maxLength={128}
                      value={editNewPassword}
                      onChange={(e) => setEditNewPassword(e.target.value)}
                      placeholder="Kosongkan jika tidak ingin mengganti password"
                      className="w-full rounded border border-slate-300 px-3 py-1.5 pr-9 text-xs focus:border-sky-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowEditPassword((v) => !v)}
                      aria-label={showEditPassword ? 'Sembunyikan password' : 'Lihat password'}
                      className="absolute right-2.5 top-1.5 text-slate-400 hover:text-sky-700"
                    >
                      {showEditPassword ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {editError && (
                <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {editError}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-sky-100 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="rounded border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-1.5 rounded bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
                >
                  <Check className="h-3.5 w-3.5" />
                  {savingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-lg border border-sky-200 bg-white shadow-xl">
            <div className="border-b border-sky-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Hapus Akun Pengguna?
              </h3>
            </div>
            <div className="p-5 text-xs leading-relaxed text-slate-600">
              Akun{' '}
              <strong className="text-slate-900">
                {deleteTarget.displayName}
              </strong>{' '}
              (@{deleteTarget.username}) akan dihapus permanen. Jika hanya ingin memblokir sementara tanpa menghapus riwayat akun, gunakan opsi{' '}
              <strong>Nonaktifkan</strong>.
            </div>
            <div className="flex justify-end gap-2 border-t border-sky-100 px-5 py-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="rounded bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-60"
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
