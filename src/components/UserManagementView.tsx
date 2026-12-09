import React, { useMemo, useState } from 'react';
import {
  Check,
  Edit2,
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
  type UserRole,
  type UserStatus,
} from '../userStore';

interface UserManagementViewProps {
  users: AppUserProfile[];
  currentUser: AppUserProfile;
  onUsersChange: (nextUsers: AppUserProfile[]) => void;
  onSelectActiveUser: (uid: string) => void;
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
    }).format(date);
  } catch {
    return '—';
  }
}

export function UserManagementView({
  users,
  currentUser,
  onUsersChange,
  onSelectActiveUser,
  onShowToast,
}: UserManagementViewProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // Create new user modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createUsername, setCreateUsername] = useState('');
  const [createDisplayName, setCreateDisplayName] = useState('');
  const [createRole, setCreateRole] = useState<UserRole>('user');
  const [createUnitKerja, setCreateUnitKerja] = useState('');
  const [createJabatan, setCreateJabatan] = useState('');
  const [createError, setCreateError] = useState('');

  // Edit existing user modal
  const [editingUser, setEditingUser] = useState<AppUserProfile | null>(null);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('user');
  const [editStatus, setEditStatus] = useState<UserStatus>('active');
  const [editUnitKerja, setEditUnitKerja] = useState('');
  const [editJabatan, setEditJabatan] = useState('');
  const [editError, setEditError] = useState('');

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<AppUserProfile | null>(null);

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
    return [...users]
      .sort((a, b) => {
        if (a.role !== b.role) return a.role === 'admin' ? -1 : 1;
        return a.displayName.localeCompare(b.displayName, 'id');
      })
      .filter((u) => {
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
    setCreateDisplayName('');
    setCreateRole('user');
    setCreateUnitKerja('');
    setCreateJabatan('');
    setCreateError('');
    setCreateModalOpen(true);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');

    const cleanUsername = createUsername.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,64}$/.test(cleanUsername)) {
      setCreateError(
        'ID/Username minimal 3 karakter dan hanya boleh huruf kecil, angka, titik (.), garis bawah (_), atau tanda hubung (-).'
      );
      return;
    }
    if (!createDisplayName.trim()) {
      setCreateError('Nama tampilan tidak boleh kosong.');
      return;
    }
    if (users.some((u) => u.username === cleanUsername)) {
      setCreateError(`Username "${cleanUsername}" sudah terdaftar.`);
      return;
    }

    const now = new Date().toISOString();
    const newUser: AppUserProfile = {
      uid: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      username: cleanUsername,
      displayName: createDisplayName.trim().slice(0, 120),
      role: createRole,
      status: 'active',
      unitKerja: createUnitKerja.trim().slice(0, 120),
      jabatan: createJabatan.trim().slice(0, 120),
      isRootAdmin: false,
      createdAt: now,
      updatedAt: now,
    };

    onUsersChange([...users, newUser]);
    onShowToast(
      `Akun ${newUser.displayName} (${createRole === 'admin' ? 'Admin' : 'User'}) berhasil ditambahkan.`
    );
    setCreateModalOpen(false);
  };

  const openEditModal = (u: AppUserProfile) => {
    setEditingUser(u);
    setEditDisplayName(u.displayName);
    setEditRole(u.role);
    setEditStatus(u.status);
    setEditUnitKerja(u.unitKerja || '');
    setEditJabatan(u.jabatan || '');
    setEditError('');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setEditError('');

    const isSelf = editingUser.uid === currentUser.uid;
    const isRootAdmin = editingUser.isRootAdmin;

    if ((isSelf || isRootAdmin) && (editRole !== 'admin' || editStatus !== 'active')) {
      setEditError(
        'Akun Administrator utama atau profil aktif Anda tidak dapat diturunkan ke User maupun dinonaktifkan.'
      );
      return;
    }

    const cleanName = editDisplayName.trim().slice(0, 120);
    if (!cleanName) {
      setEditError('Nama tampilan tidak boleh kosong.');
      return;
    }

    const nextUsers = users.map((u) =>
      u.uid === editingUser.uid
        ? {
            ...u,
            displayName: cleanName,
            role: editRole,
            status: editStatus,
            unitKerja: editUnitKerja.trim().slice(0, 120),
            jabatan: editJabatan.trim().slice(0, 120),
            updatedAt: new Date().toISOString(),
          }
        : u
    );

    onUsersChange(nextUsers);
    onShowToast(`Data pengguna ${cleanName} berhasil diperbarui.`);
    setEditingUser(null);
  };

  const handleQuickRoleToggle = (u: AppUserProfile) => {
    const isSelf = u.uid === currentUser.uid;
    if (isSelf || u.isRootAdmin) return;

    const nextRole: UserRole = u.role === 'admin' ? 'user' : 'admin';
    const nextUsers = users.map((item) =>
      item.uid === u.uid
        ? { ...item, role: nextRole, updatedAt: new Date().toISOString() }
        : item
    );
    onUsersChange(nextUsers);
    onShowToast(
      `Peran ${u.displayName} diubah menjadi ${nextRole === 'admin' ? 'Admin' : 'User'}.`
    );
  };

  const handleQuickStatusToggle = (u: AppUserProfile) => {
    const isSelf = u.uid === currentUser.uid;
    if (isSelf || u.isRootAdmin) return;

    const nextStatus: UserStatus = u.status === 'active' ? 'inactive' : 'active';
    const nextUsers = users.map((item) =>
      item.uid === u.uid
        ? { ...item, status: nextStatus, updatedAt: new Date().toISOString() }
        : item
    );
    onUsersChange(nextUsers);
    onShowToast(
      `Akun ${u.displayName} ${nextStatus === 'active' ? 'diaktifkan' : 'dinonaktifkan'}.`
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.uid === currentUser.uid || deleteTarget.isRootAdmin) {
      setDeleteTarget(null);
      return;
    }
    const nextUsers = users.filter((u) => u.uid !== deleteTarget.uid);
    onUsersChange(nextUsers);
    onShowToast(`Pengguna ${deleteTarget.displayName} dihapus.`);
    setDeleteTarget(null);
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
              Kelola daftar profil peran Admin dan User (Operator), status keaktifan, serta pindah profil pengguna aktif secara langsung.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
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
            Mengelola seluruh 14 modul laporan IKK, pengaturan Kop &amp; Tanda Tangan, ekspor CSV/PDF, serta mengelola daftar profil Admin dan User.
          </p>
        </div>
        <div className="rounded-lg border border-sky-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <UserIcon className="h-4 w-4 text-slate-600" />
            <span>Hak Akses User (Operator)</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Mengakses pratinjau laporan, input/kelola data fasyankes, ringkasan capaian, Kop &amp; Tanda Tangan, serta cetak PDF/CSV tanpa menu Manajemen User.
          </p>
        </div>
      </div>

      {/* Registered Users Table */}
      <div className="rounded-lg border border-sky-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-sky-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, ID user, unit kerja, jabatan..."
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
                <th className="px-4 py-2.5">Diperbarui</th>
                <th className="px-4 py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-200">
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Tidak ada akun pengguna yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              )}

              {filteredUsers.map((u) => {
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
                                Aktif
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
                      {formatTimestamp(u.updatedAt)}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {!isSelf && u.status === 'active' && (
                          <button
                            type="button"
                            onClick={() => onSelectActiveUser(u.uid)}
                            title="Gunakan profil pengguna ini sekarang"
                            className="inline-flex items-center gap-1 rounded border border-sky-300 bg-sky-50 px-2 py-1 text-[11px] font-medium text-sky-800 hover:bg-sky-100 whitespace-nowrap"
                          >
                            Gunakan
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => openEditModal(u)}
                          title="Edit Profil & Hak Akses"
                          className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-sky-50 whitespace-nowrap"
                        >
                          <Edit2 className="h-3 w-3" />
                          Edit
                        </button>

                        {!locked && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleQuickRoleToggle(u)}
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
                              onClick={() => handleQuickStatusToggle(u)}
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
                Tambah Profil User Baru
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
                  ID / Username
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
                  className="inline-flex items-center gap-1.5 rounded bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
                >
                  <Check className="h-3.5 w-3.5" />
                  Simpan User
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
                  ID / Username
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
                  className="inline-flex items-center gap-1.5 rounded bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
                >
                  <Check className="h-3.5 w-3.5" />
                  Simpan Perubahan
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
                Hapus Profil Pengguna?
              </h3>
            </div>
            <div className="p-5 text-xs leading-relaxed text-slate-600">
              Profil{' '}
              <strong className="text-slate-900">
                {deleteTarget.displayName}
              </strong>{' '}
              (@{deleteTarget.username}) akan dihapus dari daftar pengguna.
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
                onClick={handleConfirmDelete}
                className="rounded bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
