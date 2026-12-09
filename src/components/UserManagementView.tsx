import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Edit2,
  MailPlus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  User as UserIcon,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import {
  type AppUserInvite,
  type AppUserProfile,
  BOOTSTRAPPED_ADMIN_EMAIL,
  deleteInviteByAdmin,
  deleteUserByAdmin,
  fetchAllInvites,
  fetchAllUsers,
  updateUserByAdmin,
  upsertInviteByAdmin,
  type UserRole,
  type UserStatus,
} from '../firebase';

interface UserManagementViewProps {
  currentUser: AppUserProfile;
  onShowToast: (msg: string) => void;
}

type RoleFilter = 'all' | UserRole;
type StatusFilter = 'all' | UserStatus;

function formatTimestamp(ts?: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== 'function') return '—';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(ts.toDate());
  } catch {
    return '—';
  }
}

export function UserManagementView({
  currentUser,
  onShowToast,
}: UserManagementViewProps) {
  const [users, setUsers] = useState<AppUserProfile[]>([]);
  const [invites, setInvites] = useState<AppUserInvite[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // Edit existing user modal
  const [editingUser, setEditingUser] = useState<AppUserProfile | null>(null);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('user');
  const [editStatus, setEditStatus] = useState<UserStatus>('active');
  const [editUnitKerja, setEditUnitKerja] = useState('');
  const [editJabatan, setEditJabatan] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

  // Invite / pre-register modal
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('user');
  const [inviteUnitKerja, setInviteUnitKerja] = useState('');
  const [inviteJabatan, setInviteJabatan] = useState('');
  const [savingInvite, setSavingInvite] = useState(false);
  const [inviteError, setInviteError] = useState('');

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: 'user'; item: AppUserProfile }
    | { kind: 'invite'; item: AppUserInvite }
    | null
  >(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [userList, inviteList] = await Promise.all([
        fetchAllUsers(),
        fetchAllInvites(),
      ]);
      setUsers(userList);
      setInvites(inviteList);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const registeredEmailsSet = useMemo(
    () => new Set(users.map((u) => u.email.toLowerCase())),
    [users]
  );

  const pendingInvites = useMemo(
    () => invites.filter((inv) => !registeredEmailsSet.has(inv.email.toLowerCase())),
    [invites, registeredEmailsSet]
  );

  const stats = useMemo(() => {
    const adminCount = users.filter((u) => u.role === 'admin').length;
    const userCount = users.filter((u) => u.role === 'user').length;
    const activeCount = users.filter((u) => u.status === 'active').length;
    return {
      total: users.length,
      adminCount,
      userCount,
      activeCount,
      pendingInvites: pendingInvites.length,
    };
  }, [users, pendingInvites]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.unitKerja || '').toLowerCase().includes(q) ||
        (u.jabatan || '').toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  const openEditModal = (u: AppUserProfile) => {
    setEditingUser(u);
    setEditDisplayName(u.displayName);
    setEditRole(u.role);
    setEditStatus(u.status);
    setEditUnitKerja(u.unitKerja || '');
    setEditJabatan(u.jabatan || '');
    setEditError('');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setEditError('');

    const isSelf = editingUser.uid === currentUser.uid;
    const isRootAdmin =
      editingUser.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;

    if ((isSelf || isRootAdmin) && (editRole !== 'admin' || editStatus !== 'active')) {
      setEditError(
        'Akun Administrator utama atau sesi Anda sendiri tidak dapat diturunkan ke User maupun dinonaktifkan.'
      );
      return;
    }

    setSavingEdit(true);
    try {
      await updateUserByAdmin(editingUser.uid, {
        displayName: editDisplayName,
        role: editRole,
        status: editStatus,
        unitKerja: editUnitKerja,
        jabatan: editJabatan,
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
    const isRootAdmin = u.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;
    if (isSelf || isRootAdmin) return;

    const nextRole: UserRole = u.role === 'admin' ? 'user' : 'admin';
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
  };

  const handleQuickStatusToggle = async (u: AppUserProfile) => {
    const isSelf = u.uid === currentUser.uid;
    const isRootAdmin = u.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;
    if (isSelf || isRootAdmin) return;

    const nextStatus: UserStatus = u.status === 'active' ? 'inactive' : 'active';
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
  };

  const openNewInviteModal = (prefill?: AppUserInvite) => {
    setInviteEmail(prefill ? prefill.email : '');
    setInviteRole(prefill ? prefill.role : 'user');
    setInviteUnitKerja(prefill ? prefill.unitKerja || '' : '');
    setInviteJabatan(prefill ? prefill.jabatan || '' : '');
    setInviteError('');
    setInviteModalOpen(true);
  };

  const handleSaveInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError('');
    const normalized = inviteEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setInviteError('Masukkan alamat email Google yang valid.');
      return;
    }

    const existingRegistered = users.find(
      (u) => u.email.toLowerCase() === normalized
    );
    if (existingRegistered) {
      setInviteError(
        'Email ini sudah terdaftar pada daftar pengguna aktif. Gunakan tombol Edit pada baris pengguna terkait untuk mengubah perannya.'
      );
      return;
    }

    setSavingInvite(true);
    try {
      await upsertInviteByAdmin(
        {
          email: normalized,
          role: inviteRole,
          unitKerja: inviteUnitKerja,
          jabatan: inviteJabatan,
        },
        { uid: currentUser.uid, email: currentUser.email }
      );
      onShowToast(
        `Pra-registrasi ${normalized} (${inviteRole === 'admin' ? 'Admin' : 'User'}) tersimpan.`
      );
      setInviteModalOpen(false);
      await loadData();
    } catch (err) {
      setInviteError(
        err instanceof Error ? err.message : 'Gagal menyimpan undangan user.'
      );
    } finally {
      setSavingInvite(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.kind === 'user') {
        await deleteUserByAdmin(deleteTarget.item.uid);
        onShowToast(`Profil ${deleteTarget.item.displayName} dihapus.`);
      } else {
        await deleteInviteByAdmin(deleteTarget.item.id);
        onShowToast(`Undangan ${deleteTarget.item.email} dibatalkan.`);
      }
      setDeleteTarget(null);
      await loadData();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-900">
              Manajemen User (Admin &amp; User)
            </h1>
            <p className="mt-0.5 text-xs text-slate-600">
              Atur hak akses peran Admin dan User (Operator), status keaktifan akun, serta pra-registrasi email Google sebelum pengguna masuk pertama kali.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Muat Ulang
            </button>
            <button
              type="button"
              onClick={() => openNewInviteModal()}
              className="inline-flex items-center gap-1.5 rounded bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap"
            >
              <MailPlus className="h-3.5 w-3.5" />
              Tambah / Undang User
            </button>
          </div>
        </div>

        {/* Single-Elevation Stat Strip */}
        <div className="mt-4 grid grid-cols-2 divide-y divide-slate-200 rounded border border-slate-200 bg-slate-50 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="px-4 py-2.5">
            <div className="text-[11px] font-medium text-slate-500">Total Akun Terdaftar</div>
            <div className="mt-0.5 font-mono-num text-lg font-bold text-slate-900">
              {stats.total}
            </div>
          </div>
          <div className="px-4 py-2.5">
            <div className="text-[11px] font-medium text-slate-500">Administrator (Admin)</div>
            <div className="mt-0.5 font-mono-num text-lg font-bold text-teal-800">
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
            <div className="text-[11px] font-medium text-slate-500">Pra-Registrasi Tertunda</div>
            <div className="mt-0.5 font-mono-num text-lg font-bold text-amber-700">
              {stats.pendingInvites}
            </div>
          </div>
        </div>
      </div>

      {/* Role Permissions Reference Strip */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-teal-900">
            <Shield className="h-4 w-4 text-teal-700" />
            <span>Hak Akses Admin</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Mengelola seluruh 14 modul laporan IKK, pengaturan Kop &amp; Tanda Tangan, ekspor CSV/PDF, serta mengelola akun Admin dan User.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <UserIcon className="h-4 w-4 text-slate-600" />
            <span>Hak Akses User (Operator)</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Mengakses pratinjau laporan, input/kelola data fasyankes, ringkasan capaian, Kop &amp; Tanda Tangan, serta cetak PDF/CSV tanpa akses Manajemen User.
          </p>
        </div>
      </div>

      {/* Registered Users Table */}
      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, email, unit kerja, jabatan..."
              className="w-full rounded border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as RoleFilter)}
              aria-label="Filter Peran"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
            >
              <option value="all">Semua Peran</option>
              <option value="admin">Admin</option>
              <option value="user">User</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              aria-label="Filter Status"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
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
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <th className="px-4 py-2.5">Pengguna</th>
                <th className="px-4 py-2.5">Unit Kerja &amp; Jabatan</th>
                <th className="px-4 py-2.5">Peran</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Login Terakhir</th>
                <th className="px-4 py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading && (
                <>
                  {[1, 2, 3].map((row) => (
                    <tr key={row} className="animate-pulse">
                      <td className="px-4 py-3">
                        <div className="h-3.5 w-32 rounded bg-slate-200" />
                        <div className="mt-1 h-2.5 w-44 rounded bg-slate-100" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-3 w-28 rounded bg-slate-100" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-5 w-14 rounded bg-slate-100" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-5 w-14 rounded bg-slate-100" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-3 w-24 rounded bg-slate-100" />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="ml-auto h-6 w-28 rounded bg-slate-100" />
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
                  const isRootAdmin =
                    u.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;
                  const locked = isSelf || isRootAdmin;

                  return (
                    <tr key={u.uid} className="hover:bg-slate-50/80">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          {u.photoURL ? (
                            <img
                              src={u.photoURL}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="h-7 w-7 rounded border border-slate-200 object-cover shrink-0"
                            />
                          ) : (
                            <div className="flex h-7 w-7 items-center justify-center rounded border border-slate-200 bg-slate-100 text-[11px] font-bold text-slate-600 shrink-0">
                              {u.displayName.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                              <span className="truncate">{u.displayName}</span>
                              {isSelf && (
                                <span className="rounded border border-slate-300 bg-slate-100 px-1 py-0 text-[10px] font-medium text-slate-600">
                                  Anda
                                </span>
                              )}
                            </div>
                            <div className="truncate text-[11px] text-slate-500">
                              {u.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="text-slate-800">
                          {u.unitKerja ? u.unitKerja : <span className="text-slate-400">Belum diatur</span>}
                        </div>
                        {u.jabatan && (
                          <div className="text-[11px] text-slate-500">{u.jabatan}</div>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold ${
                            u.role === 'admin'
                              ? 'border-teal-700 bg-teal-50 text-teal-900'
                              : 'border-slate-300 bg-white text-slate-700'
                          }`}
                        >
                          {u.role === 'admin' ? (
                            <Shield className="h-3 w-3 text-teal-700" />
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
                            title="Edit Profil & Hak Akses"
                            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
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
                                className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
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
                                onClick={() => setDeleteTarget({ kind: 'user', item: u })}
                                title="Hapus Data Pengguna"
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

      {/* Pre-registered Invites Table */}
      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex flex-col gap-2 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xs font-bold text-slate-900">
              Daftar Pra-Registrasi / Undangan Email
            </h2>
            <p className="text-[11px] text-slate-500">
              Pengguna yang didaftarkan di sini akan otomatis menerima peran dan unit kerja tersebut saat pertama kali masuk dengan Google.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openNewInviteModal()}
            className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 self-start sm:self-auto whitespace-nowrap"
          >
            <MailPlus className="h-3.5 w-3.5" />
            Daftarkan Email Baru
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <th className="px-4 py-2">Alamat Email Google</th>
                <th className="px-4 py-2">Peran Awal</th>
                <th className="px-4 py-2">Unit Kerja / Jabatan</th>
                <th className="px-4 py-2">Didaftarkan Oleh</th>
                <th className="px-4 py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {pendingInvites.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                    Belum ada undangan email yang menunggu login pertama.
                  </td>
                </tr>
              ) : (
                pendingInvites.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      {inv.email}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold ${
                          inv.role === 'admin'
                            ? 'border-teal-700 bg-teal-50 text-teal-900'
                            : 'border-slate-300 bg-white text-slate-700'
                        }`}
                      >
                        {inv.role === 'admin' ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">
                      {inv.unitKerja || <span className="text-slate-400">—</span>}
                      {inv.jabatan ? ` · ${inv.jabatan}` : ''}
                    </td>
                    <td className="px-4 py-2.5 text-[11px] text-slate-500">
                      {inv.invitedByEmail}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openNewInviteModal(inv)}
                          className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Edit2 className="h-3 w-3" />
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ kind: 'invite', item: inv })}
                          className="inline-flex items-center gap-1 rounded border border-red-200 bg-white px-2 py-1 text-[11px] font-medium text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" />
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT USER MODAL */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Edit Pengguna
              </h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 p-5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Email Google
                </label>
                <input
                  type="text"
                  value={editingUser.email}
                  disabled
                  className="w-full rounded border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-slate-600"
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
                  className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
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
                      editingUser.uid === currentUser.uid ||
                      editingUser.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
                    }
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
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
                      editingUser.uid === currentUser.uid ||
                      editingUser.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
                    }
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
                  >
                    <option value="active">Aktif</option>
                    <option value="inactive">Nonaktif</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Unit Kerja / Fasyankes
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={editUnitKerja}
                  onChange={(e) => setEditUnitKerja(e.target.value)}
                  placeholder="Contoh: Puskesmas Ciruas / Bidang P2P Dinkes"
                  className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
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
                  placeholder="Contoh: Pengelola Program IKK"
                  className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>

              {editError && (
                <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {editError}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="rounded border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-1.5 rounded bg-teal-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
                >
                  <Check className="h-3.5 w-3.5" />
                  {savingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INVITE / PRE-REGISTER USER MODAL */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Tambah / Pra-Registrasi User
              </h3>
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveInvite} className="space-y-3.5 p-5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Alamat Email Google
                </label>
                <input
                  type="email"
                  required
                  maxLength={254}
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="nama.petugas@gmail.com"
                  className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Tetapkan Peran (Role)
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as UserRole)}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                >
                  <option value="user">User (Operator Pelaporan IKK)</option>
                  <option value="admin">Admin (Pengelola Penuh &amp; Manajemen User)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Unit Kerja / Fasyankes (Opsional)
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={inviteUnitKerja}
                  onChange={(e) => setInviteUnitKerja(e.target.value)}
                  placeholder="Contoh: Puskesmas Anyer"
                  className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Jabatan (Opsional)
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={inviteJabatan}
                  onChange={(e) => setInviteJabatan(e.target.value)}
                  placeholder="Contoh: Admin Data Puskesmas"
                  className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>

              {inviteError && (
                <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {inviteError}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="rounded border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingInvite}
                  className="inline-flex items-center gap-1.5 rounded bg-teal-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
                >
                  <Check className="h-3.5 w-3.5" />
                  {savingInvite ? 'Menyimpan...' : 'Simpan Undangan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-lg border border-slate-200 bg-white shadow-xl">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                {deleteTarget.kind === 'user'
                  ? 'Hapus Profil Pengguna?'
                  : 'Hapus Undangan Email?'}
              </h3>
            </div>
            <div className="p-5 text-xs leading-relaxed text-slate-600">
              {deleteTarget.kind === 'user' ? (
                <>
                  Data profil{' '}
                  <strong className="text-slate-900">
                    {deleteTarget.item.displayName}
                  </strong>{' '}
                  ({deleteTarget.item.email}) akan dihapus dari daftar pengguna. Jika Anda ingin memblokir akses masuknya secara permanen, gunakan opsi{' '}
                  <strong>Nonaktifkan</strong>.
                </>
              ) : (
                <>
                  Pra-registrasi untuk{' '}
                  <strong className="text-slate-900">
                    {deleteTarget.item.email}
                  </strong>{' '}
                  akan dibatalkan.
                </>
              )}
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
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
