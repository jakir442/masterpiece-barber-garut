"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  IdCard,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";

type UserRole = "admin" | "karyawan";

interface Branch {
  _id: string;
  nama: string;
  slug: string;
  aktif: boolean;
}

interface Account {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  employeeId?: string;
  employmentStartYear?: number | null;
  branchId:
    | {
        _id: string;
        nama: string;
        slug: string;
      }
    | string
    | null;
  createdAt?: string;
}

interface AccountForm {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  branchId: string;
  employmentStartYear: string;
}

interface ApiError {
  message?: string;
}

interface AccountsResponse {
  data: Account[];
}

interface BranchesResponse {
  data: Branch[];
}

interface AccountResponse {
  message?: string;
  data?: Account;
}

const CURRENT_YEAR = new Date().getFullYear();

const YEAR_OPTIONS = Array.from(
  { length: CURRENT_YEAR - 1999 },
  (_, index) => CURRENT_YEAR - index,
);

const EMPTY_FORM: AccountForm = {
  name: "",
  email: "",
  password: "",
  role: "admin",
  branchId: "",
  employmentStartYear: String(CURRENT_YEAR),
};

async function readResponse<T>(response: Response): Promise<T> {
  const result = (await response.json().catch(() => ({}))) as T & ApiError;

  if (!response.ok) {
    throw new Error(result.message || "Terjadi kesalahan.");
  }

  return result;
}

function getBranchId(account: Account): string {
  if (!account.branchId) return "";

  return typeof account.branchId === "string" ? account.branchId : account.branchId._id;
}

function getBranchName(account: Account, branches: Branch[]): string {
  if (!account.branchId) return "Tidak ada cabang";

  if (typeof account.branchId !== "string") {
    return account.branchId.nama;
  }

  return branches.find((branch) => branch._id === account.branchId)?.nama ?? "Cabang";
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Terjadi kesalahan yang tidak diketahui.";
}

export default function UsersManagement() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("semua");
  const [branchFilter, setBranchFilter] = useState("semua");
  const [statusFilter, setStatusFilter] = useState("semua");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);
  const [form, setForm] = useState<AccountForm>(EMPTY_FORM);

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;

    async function loadInitialData() {
      try {
        const [usersResponse, branchesResponse] = await Promise.all([
          fetch("/api/super-admin/users", {
            cache: "no-store",
            signal: controller.signal,
          }),
          fetch("/api/super-admin/branches", {
            cache: "no-store",
            signal: controller.signal,
          }),
        ]);

        const [usersResult, branchesResult] = await Promise.all([
          readResponse<AccountsResponse>(usersResponse),
          readResponse<BranchesResponse>(branchesResponse),
        ]);

        if (!mounted) return;

        setAccounts(usersResult.data);
        setBranches(branchesResult.data);
        setError("");
      } catch (err) {
        if (!mounted || controller.signal.aborted) return;
        setError(getErrorMessage(err));
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void loadInitialData();

    return () => {
      mounted = false;
      controller.abort();
    };
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [usersResponse, branchesResponse] = await Promise.all([
        fetch("/api/super-admin/users", { cache: "no-store" }),
        fetch("/api/super-admin/branches", { cache: "no-store" }),
      ]);

      const [usersResult, branchesResult] = await Promise.all([
        readResponse<AccountsResponse>(usersResponse),
        readResponse<BranchesResponse>(branchesResponse),
      ]);

      setAccounts(usersResult.data);
      setBranches(branchesResult.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const filteredAccounts = accounts.filter((account) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      !keyword ||
      account.name.toLowerCase().includes(keyword) ||
      account.email.toLowerCase().includes(keyword) ||
      (account.employeeId ?? "").toLowerCase().includes(keyword);

    const matchesRole = roleFilter === "semua" || account.role === roleFilter;

    const matchesBranch = branchFilter === "semua" || getBranchId(account) === branchFilter;

    const matchesStatus =
      statusFilter === "semua" ||
      (statusFilter === "aktif" && account.active) ||
      (statusFilter === "nonaktif" && !account.active);

    return matchesSearch && matchesRole && matchesBranch && matchesStatus;
  });

  const activeCount = accounts.filter((account) => account.active).length;
  const adminCount = accounts.filter((account) => account.role === "admin").length;
  const employeeCount = accounts.filter((account) => account.role === "karyawan").length;

  const employeeIdsMissing = accounts.filter(
    (account) => account.role === "karyawan" && !account.employeeId,
  ).length;

  function openCreateModal() {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      branchId: branches.find((branch) => branch.aktif)?._id ?? "",
    });
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEditModal(account: Account) {
    setEditing(account);

    setForm({
      name: account.name,
      email: account.email,
      password: "",
      role: account.role,
      branchId: getBranchId(account),
      employmentStartYear: String(account.employmentStartYear ?? CURRENT_YEAR),
    });

    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (name.length < 2 || name.length > 100) {
      setError("Nama lengkap harus terdiri dari 2–100 karakter.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Masukkan alamat email yang valid.");
      return;
    }

    if (!editing && password.length < 8) {
      setError("Password awal wajib diisi minimal 8 karakter.");
      return;
    }

    if (!form.branchId) {
      setError("Pilih cabang untuk akun ini.");
      return;
    }

    let employmentStartYear: number | undefined;

    if (form.role === "karyawan") {
      const year = Number(form.employmentStartYear);

      if (!Number.isInteger(year) || year < 2000 || year > CURRENT_YEAR) {
        setError("Pilih tahun pertama bekerja yang valid.");
        return;
      }

      employmentStartYear = year;
    }

    setSaving(true);

    try {
      const payload: Record<string, string | number | null> = {
        name,
        email,
        role: form.role,
        branchId: form.branchId,
      };

      // Password hanya dikirim ketika membuat akun baru.
      // Saat edit, password akun tidak disentuh.
      if (!editing) {
        payload.password = password;
      }

      if (form.role === "karyawan") {
        payload.employmentStartYear = employmentStartYear!;
      } else if (editing) {
        payload.employmentStartYear = null;
      }

      const response = await fetch(
        editing ? `/api/super-admin/users/${editing._id}` : "/api/super-admin/users",
        {
          method: editing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const result = await readResponse<AccountResponse>(response);
      const savedAccount = result.data;
      const wasEditing = Boolean(editing);

      setModalOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);

      if (!wasEditing && savedAccount?.role === "karyawan" && savedAccount.employeeId) {
        setSuccess(`Akun karyawan berhasil dibuat. ID karyawan: ${savedAccount.employeeId}`);
      } else {
        setSuccess(
          result.message ||
            (wasEditing ? "Akun berhasil diperbarui." : "Akun berhasil ditambahkan."),
        );
      }

      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(account: Account) {
    const action = account.active ? "menonaktifkan" : "mengaktifkan";

    if (!window.confirm(`Apakah kamu yakin ingin ${action} akun ${account.name}?`)) {
      return;
    }

    setError("");
    setSuccess("");
    setProcessingId(account._id);

    try {
      const response = await fetch(`/api/super-admin/users/${account._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          active: !account.active,
        }),
      });

      const result = await readResponse<AccountResponse>(response);

      setAccounts((current) =>
        current.map((item) =>
          item._id === account._id ? { ...item, active: !account.active } : item,
        ),
      );

      setSuccess(
        result.message ||
          (account.active ? "Akun berhasil dinonaktifkan." : "Akun berhasil diaktifkan."),
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setProcessingId(null);
    }
  }

  async function deleteAccount(account: Account) {
    const confirmed = window.confirm(
      `Hapus akun ${account.name} (${account.email}) secara permanen? Tindakan ini tidak dapat dibatalkan.`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setProcessingId(account._id);

    try {
      const response = await fetch(`/api/super-admin/users/${account._id}`, { method: "DELETE" });

      const result = await readResponse<AccountResponse>(response);

      setAccounts((current) => current.filter((item) => item._id !== account._id));

      setSuccess(result.message || "Akun berhasil dihapus.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setProcessingId(null);
    }
  }

  async function copyEmployeeId(employeeId: string) {
    try {
      await navigator.clipboard.writeText(employeeId);
      setSuccess(`ID karyawan ${employeeId} berhasil disalin.`);
    } catch {
      setError("Tidak dapat menyalin ID. Silakan salin secara manual.");
    }
  }

  return (
    <div className="min-w-0 space-y-7 text-[var(--sa-teks)]">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--sa-aksen)]">
            <ShieldCheck size={15} />
            Super Admin
          </div>

          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Manajemen Akun</h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--sa-halus)]">
            Kelola akun Admin dan Karyawan, penempatan cabang, ID karyawan, serta status akses
            operasional.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium text-[var(--sa-halus)] transition hover:bg-white/[0.07] disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Muat ulang
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--sa-aksen)] px-4 py-3 text-sm font-semibold text-[var(--sa-di-aksen)] transition hover:bg-[var(--sa-aksen2)]"
          >
            <Plus size={17} />
            Tambah akun
          </button>
        </div>
      </div>

      {error && !modalOpen && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/[0.07] p-4 text-sm text-red-300"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span className="min-w-0 flex-1">{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Tutup pesan kesalahan">
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4 text-sm text-emerald-300"
        >
          <Check size={18} />
          <span className="min-w-0 flex-1">{success}</span>
          <button type="button" onClick={() => setSuccess("")} aria-label="Tutup pesan berhasil">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard icon={<Users size={19} />} label="Total akun" value={accounts.length} />
        <StatCard icon={<Check size={19} />} label="Akun aktif" value={activeCount} />
        <StatCard icon={<ShieldCheck size={19} />} label="Admin" value={adminCount} />
        <StatCard icon={<UserRound size={19} />} label="Karyawan" value={employeeCount} />
      </div>

      {employeeIdsMissing > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-4 text-sm text-amber-200">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">
              Ada {employeeIdsMissing} akun karyawan yang belum memiliki ID.
            </p>
            <p className="mt-1 text-xs leading-5 text-amber-100/70">
              Periksa akun tersebut sebelum memperbaiki ID karyawan.
            </p>
          </div>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[var(--sa-panel)]">
        <div className="border-b border-white/[0.08] p-4 sm:p-5">
          <div className="mb-5">
            <h2 className="text-base font-semibold">Daftar akun</h2>
            <p className="mt-1 text-sm text-[var(--sa-redup)]">
              {filteredAccounts.length} akun ditampilkan
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <label className="relative block">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--sa-redup)]"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari nama, email, atau ID..."
                aria-label="Cari akun"
                className="w-full rounded-xl border border-white/10 bg-[var(--sa-dasar)] py-3 pl-10 pr-3 text-sm outline-none transition placeholder:text-[var(--sa-redup)] focus:border-[var(--sa-aksen)]/70"
              />
            </label>

            <FilterSelect
              label="Semua role"
              value={roleFilter}
              onChange={setRoleFilter}
              options={[
                { value: "semua", label: "Semua role" },
                { value: "admin", label: "Admin" },
                { value: "karyawan", label: "Karyawan" },
              ]}
            />

            <FilterSelect
              label="Semua cabang"
              value={branchFilter}
              onChange={setBranchFilter}
              options={[
                { value: "semua", label: "Semua cabang" },
                ...branches.map((branch) => ({
                  value: branch._id,
                  label: branch.nama,
                })),
              ]}
            />

            <FilterSelect
              label="Semua status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "semua", label: "Semua status" },
                { value: "aktif", label: "Aktif" },
                { value: "nonaktif", label: "Nonaktif" },
              ]}
            />
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-sm text-[var(--sa-halus)]">
            <LoaderCircle size={25} className="animate-spin text-[var(--sa-aksen)]" />
            Memuat data akun...
          </div>
        ) : filteredAccounts.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-[var(--sa-aksen)]">
              <Users size={24} />
            </div>
            <h3 className="font-medium">Akun tidak ditemukan</h3>
            <p className="mt-2 max-w-sm text-sm text-[var(--sa-redup)]">
              Coba ubah kata kunci atau filter, atau tambahkan akun baru.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] uppercase tracking-[0.13em] text-[var(--sa-redup)]">
                  <th className="px-5 py-4 font-medium">Pengguna / ID</th>
                  <th className="px-5 py-4 font-medium">Role</th>
                  <th className="px-5 py-4 font-medium">Cabang</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 text-right font-medium">Tindakan</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.06]">
                {filteredAccounts.map((account) => (
                  <tr key={account._id} className="transition hover:bg-white/[0.025]">
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--sa-aksen)]/20 bg-[var(--sa-aksen)]/[0.08] text-sm font-semibold text-[var(--sa-aksen)]">
                          {account.name.charAt(0).toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <p className="max-w-[250px] truncate text-sm font-medium text-[var(--sa-teks)]">
                            {account.name}
                          </p>
                          <p className="mt-1 max-w-[250px] truncate text-xs text-[var(--sa-redup)]">
                            {account.email}
                          </p>

                          {account.role === "karyawan" && (
                            <div className="mt-2">
                              {account.employeeId ? (
                                <button
                                  type="button"
                                  onClick={() => void copyEmployeeId(account.employeeId!)}
                                  title="Salin ID karyawan"
                                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--sa-aksen)]/20 bg-[var(--sa-aksen)]/[0.06] px-2 py-1 font-mono text-xs font-semibold tracking-wider text-[var(--sa-aksen)] transition hover:bg-[var(--sa-aksen)]/[0.12]"
                                >
                                  <IdCard size={13} />
                                  {account.employeeId}
                                  <Copy size={12} />
                                </button>
                              ) : (
                                <span className="inline-flex rounded-md border border-amber-400/20 bg-amber-400/[0.06] px-2 py-1 text-xs text-amber-300">
                                  ID belum tersedia
                                </span>
                              )}

                              {account.employmentStartYear && (
                                <p className="mt-1 text-[11px] text-[var(--sa-redup)]">
                                  Tahun masuk: {account.employmentStartYear}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <RoleBadge role={account.role} />
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-sm text-[var(--sa-halus)]">
                        {getBranchName(account, branches)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge active={account.active} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(account)}
                          title="Edit akun"
                          aria-label={`Edit akun ${account.name}`}
                          className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-[var(--sa-halus)] transition hover:border-[var(--sa-aksen)]/40 hover:bg-[var(--sa-aksen)]/[0.08] hover:text-[var(--sa-aksen)]"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() => void toggleStatus(account)}
                          disabled={processingId === account._id}
                          title={account.active ? "Nonaktifkan akun" : "Aktifkan akun"}
                          aria-label={
                            account.active
                              ? `Nonaktifkan ${account.name}`
                              : `Aktifkan ${account.name}`
                          }
                          className={`flex size-9 items-center justify-center rounded-lg border transition disabled:opacity-50 ${
                            account.active
                              ? "border-white/10 text-[var(--sa-halus)] hover:border-amber-400/30 hover:bg-amber-400/[0.07] hover:text-amber-300"
                              : "border-emerald-400/20 text-emerald-400 hover:bg-emerald-400/[0.08]"
                          }`}
                        >
                          {processingId === account._id ? (
                            <LoaderCircle size={16} className="animate-spin" />
                          ) : account.active ? (
                            <X size={16} />
                          ) : (
                            <Check size={16} />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => void deleteAccount(account)}
                          disabled={processingId === account._id}
                          title="Hapus akun"
                          aria-label={`Hapus akun ${account.name}`}
                          className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-[var(--sa-halus)] transition hover:border-red-400/30 hover:bg-red-400/[0.07] hover:text-red-300 disabled:opacity-50"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col gap-2 border-t border-white/[0.08] px-5 py-4 text-xs text-[var(--sa-redup)] sm:flex-row sm:items-center sm:justify-between">
          <span>Manajemen akun cabang Masterpiece Barber Garut</span>
          <span>Password awal ditentukan saat akun dibuat.</span>
        </div>
      </section>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-modal-title"
            className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[var(--sa-panel)] shadow-2xl shadow-black/40"
          >
            <div className="flex items-start justify-between border-b border-white/[0.08] p-5 sm:p-6">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--sa-aksen)]">
                  Pengelolaan pengguna
                </p>
                <h2 id="account-modal-title" className="text-xl font-semibold">
                  {editing ? "Edit akun" : "Tambah akun baru"}
                </h2>
                <p className="mt-2 text-sm text-[var(--sa-redup)]">
                  {editing
                    ? "Perbarui informasi akun. Password tidak diubah di sini."
                    : "Buat akun Admin atau Karyawan untuk cabang."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Tutup formulir"
                className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-[var(--sa-halus)] hover:bg-white/5 disabled:opacity-50"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-sm text-red-300"
                >
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {editing?.role === "karyawan" && editing.employeeId && (
                <div className="rounded-xl border border-[var(--sa-aksen)]/20 bg-[var(--sa-aksen)]/[0.06] p-4">
                  <div className="flex items-center gap-2 text-xs text-[var(--sa-halus)]">
                    <IdCard size={15} className="text-[var(--sa-aksen)]" />
                    ID Karyawan
                  </div>
                  <p className="mt-2 font-mono text-xl font-semibold tracking-[0.15em] text-[var(--sa-aksen)]">
                    {editing.employeeId}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[var(--sa-redup)]">
                    ID dibuat otomatis oleh sistem dan tidak dapat diubah melalui formulir ini.
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <label
                  htmlFor="account-name"
                  className="block text-sm font-medium text-[var(--sa-halus)]"
                >
                  Nama lengkap
                </label>
                <input
                  id="account-name"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="Masukkan nama lengkap"
                  className="w-full rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-4 py-3 text-sm outline-none transition placeholder:text-[var(--sa-redup)] focus:border-[var(--sa-aksen)]/70"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="account-email"
                  className="block text-sm font-medium text-[var(--sa-halus)]"
                >
                  Email
                </label>
                <input
                  id="account-email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-4 py-3 text-sm outline-none transition placeholder:text-[var(--sa-redup)] focus:border-[var(--sa-aksen)]/70"
                />
              </div>

              {!editing && (
                <div className="space-y-2">
                  <label
                    htmlFor="account-password"
                    className="block text-sm font-medium text-[var(--sa-halus)]"
                  >
                    Password awal
                  </label>
                  <input
                    id="account-password"
                    type="password"
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(event) => setForm({ ...form, password: event.target.value })}
                    placeholder="Masukkan password minimal 8 karakter"
                    className="w-full rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-4 py-3 text-sm outline-none transition placeholder:text-[var(--sa-redup)] focus:border-[var(--sa-aksen)]/70"
                  />
                  <p className="text-xs leading-5 text-[var(--sa-redup)]">
                    Password wajib diisi dan minimal 8 karakter. Berikan password ini kepada pemilik
                    akun secara aman.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="account-role"
                    className="block text-sm font-medium text-[var(--sa-halus)]"
                  >
                    Role
                  </label>
                  <div className="relative">
                    <select
                      id="account-role"
                      value={form.role}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          role: event.target.value as UserRole,
                        })
                      }
                      className="w-full appearance-none rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-4 py-3 pr-10 text-sm outline-none focus:border-[var(--sa-aksen)]/70"
                    >
                      <option value="admin">Admin</option>
                      <option value="karyawan">Karyawan</option>
                    </select>
                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--sa-redup)]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="account-branch"
                    className="block text-sm font-medium text-[var(--sa-halus)]"
                  >
                    Cabang
                  </label>
                  <div className="relative">
                    <select
                      id="account-branch"
                      required
                      value={form.branchId}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          branchId: event.target.value,
                        })
                      }
                      className="w-full appearance-none rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-4 py-3 pr-10 text-sm outline-none focus:border-[var(--sa-aksen)]/70"
                    >
                      <option value="">Pilih cabang</option>
                      {branches
                        .filter((branch) => branch.aktif || branch._id === form.branchId)
                        .map((branch) => (
                          <option key={branch._id} value={branch._id}>
                            {branch.nama}
                            {!branch.aktif ? " (Nonaktif)" : ""}
                          </option>
                        ))}
                    </select>
                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--sa-redup)]"
                    />
                  </div>
                </div>
              </div>

              {form.role === "karyawan" && (
                <div className="space-y-2">
                  <label
                    htmlFor="account-employment-year"
                    className="block text-sm font-medium text-[var(--sa-halus)]"
                  >
                    Tahun pertama bekerja
                  </label>
                  <div className="relative">
                    <select
                      id="account-employment-year"
                      required
                      value={form.employmentStartYear}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          employmentStartYear: event.target.value,
                        })
                      }
                      className="w-full appearance-none rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-4 py-3 pr-10 text-sm outline-none focus:border-[var(--sa-aksen)]/70"
                    >
                      {YEAR_OPTIONS.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--sa-redup)]"
                    />
                  </div>
                  <p className="text-xs leading-5 text-[var(--sa-redup)]">
                    {editing
                      ? "Tahun kerja saat ini ditampilkan otomatis dan dapat diubah."
                      : "Pilih tahun saat karyawan pertama kali mulai bekerja."}
                  </p>
                </div>
              )}

              {form.role === "karyawan" && !editing && (
                <div className="rounded-xl border border-[var(--sa-aksen)]/20 bg-[var(--sa-aksen)]/[0.05] p-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-[var(--sa-aksen)]">
                    <IdCard size={17} />
                    ID karyawan dibuat otomatis
                  </div>
                  <p className="mt-2 text-xs leading-5 text-[var(--sa-halus)]">
                    ID final akan ditentukan oleh server setelah akun berhasil dibuat.
                  </p>
                </div>
              )}

              {editing && (
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[var(--sa-aksen)]" />
                    <div>
                      <p className="text-sm font-medium">Password tidak diubah</p>
                      <p className="mt-1 text-xs leading-5 text-[var(--sa-redup)]">
                        Password akun tetap seperti sebelumnya ketika informasi akun diedit.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-[var(--sa-halus)] transition hover:bg-white/[0.04] disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving || branches.length === 0}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--sa-aksen)] px-5 py-3 text-sm font-semibold text-[var(--sa-di-aksen)] transition hover:bg-[var(--sa-aksen2)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={16} className="animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      {editing ? <Check size={16} /> : <Plus size={16} />}
                      {editing ? "Simpan perubahan" : "Buat akun"}
                    </>
                  )}
                </button>
              </div>

              {branches.length === 0 && (
                <p className="text-xs leading-5 text-amber-300">
                  Belum ada cabang yang tersedia. Tambahkan dan aktifkan cabang terlebih dahulu.
                </p>
              )}
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-white/[0.09] bg-[var(--sa-panel)] p-4 sm:p-5">
      <div className="mb-4 flex size-10 items-center justify-center rounded-xl border border-[var(--sa-aksen)]/20 bg-[var(--sa-aksen)]/[0.08] text-[var(--sa-aksen)]">
        {icon}
      </div>
      <p className="text-xs text-[var(--sa-redup)] sm:text-sm">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{value}</p>
    </div>
  );
}

function RoleBadge({ role }: { role: UserRole }) {
  const isAdmin = role === "admin";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
        isAdmin
          ? "border-[var(--sa-aksen)]/25 bg-[var(--sa-aksen)]/[0.08] text-[var(--sa-aksen2)]"
          : "border-sky-400/20 bg-sky-400/[0.06] text-sky-300"
      }`}
    >
      {isAdmin ? <ShieldCheck size={13} /> : <UserRound size={13} />}
      {isAdmin ? "Admin" : "Karyawan"}
    </span>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
        active
          ? "border-emerald-400/20 bg-emerald-400/[0.06] text-emerald-300"
          : "border-white/10 bg-white/[0.04] text-[var(--sa-redup)]"
      }`}
    >
      <span className={`size-1.5 rounded-full ${active ? "bg-emerald-400" : "bg-[#777C83]"}`} />
      {active ? "Aktif" : "Nonaktif"}
    </span>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full appearance-none rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-3 py-3 pr-10 text-sm text-[var(--sa-halus)] outline-none transition focus:border-[var(--sa-aksen)]/70"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--sa-redup)]"
      />
    </div>
  );
}
