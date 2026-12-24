"use client";

import { useCallback, useMemo, useState } from "react";
import {
  AlertCircle,
  Building2,
  Check,
  ChevronDown,
  Clock3,
  LoaderCircle,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Store,
  X,
} from "lucide-react";

type Branch = {
  _id: string;
  nama: string;
  slug: string;
  alamat: string;
  jamOperasional: string;
  whatsapp: string;
  foto: string;
  deskripsi: string;
  aktif: boolean;
  urutan: number;
  createdAt?: string;
  updatedAt?: string;
};

type ApiResponse<T> = {
  data?: T;
  message?: string;
};

type BranchForm = {
  nama: string;
  slug: string;
  alamat: string;
  jamOperasional: string;
  whatsapp: string;
  foto: string;
  deskripsi: string;
  aktif: boolean;
  urutan: number;
};

const EMPTY_FORM: BranchForm = {
  nama: "",
  slug: "",
  alamat: "",
  jamOperasional: "09.00–21.00 WIB",
  whatsapp: "",
  foto: "",
  deskripsi: "",
  aktif: true,
  urutan: 0,
};

type BranchItem = {
  _id: string;
  nama: string;
  slug: string;
  alamat: string;
  jamOperasional: string;
  whatsapp: string;
  foto: string;
  deskripsi: string;
  aktif: boolean;
  urutan: number;
  createdAt?: string;
  updatedAt?: string;
};

type BranchesManagementProps = {
  initialBranches?: BranchItem[];
};

async function readResponse<T>(response: Response): Promise<T> {
  const text = await response.text();

  let result: ApiResponse<T> = {};

  try {
    result = text ? (JSON.parse(text) as ApiResponse<T>) : {};
  } catch {
    // Respons bukan JSON.
  }

  if (!response.ok) {
    throw new Error(
      result.message || `Permintaan gagal (${response.status} ${response.statusText}).`,
    );
  }

  if (!text || !Object.keys(result).length) {
    throw new Error("Server memberikan respons yang tidak valid.");
  }

  return result.data as T;
}

function createSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Terjadi kesalahan yang tidak diketahui.";
}

function formatDate(value?: string) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
        active
          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
          : "border-red-500/20 bg-red-500/10 text-red-400"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-400" : "bg-red-400"}`} />
      {active ? "Aktif" : "Nonaktif"}
    </span>
  );
}

export default function BranchesManagement({ initialBranches = [] }: BranchesManagementProps) {
  const [branches, setBranches] = useState<BranchItem[]>(
    Array.isArray(initialBranches) ? initialBranches : [],
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("semua");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [form, setForm] = useState<BranchForm>(EMPTY_FORM);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const loadBranches = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/super-admin/branches", {
        method: "GET",
        cache: "no-store",
      });

      const data = await readResponse<Branch[]>(response);

      setBranches(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const filteredBranches = useMemo(() => {
    const query = search.trim().toLowerCase();

    const safeBranches = Array.isArray(branches) ? branches : [];

    return safeBranches.filter((branch) => {
      const matchesSearch =
        !query ||
        branch.nama.toLowerCase().includes(query) ||
        branch.slug.toLowerCase().includes(query) ||
        branch.alamat.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "semua" ||
        (statusFilter === "aktif" && branch.aktif) ||
        (statusFilter === "nonaktif" && !branch.aktif);

      return matchesSearch && matchesStatus;
    });
  }, [branches, search, statusFilter]);

  const safeBranches = Array.isArray(branches) ? branches : [];
  const activeCount = safeBranches.filter((branch) => branch.aktif).length;
  const inactiveCount = safeBranches.length - activeCount;

  function openCreateModal() {
    setEditingBranch(null);
    setForm({ ...EMPTY_FORM, urutan: safeBranches.length + 1 });
    setSlugManuallyEdited(false);
    setError("");
    setNotice("");
    setModalOpen(true);
  }

  function openEditModal(branch: Branch) {
    setEditingBranch(branch);

    setForm({
      nama: branch.nama,
      slug: branch.slug,
      alamat: branch.alamat,
      jamOperasional: branch.jamOperasional,
      whatsapp: branch.whatsapp,
      foto: branch.foto || "",
      deskripsi: branch.deskripsi || "",
      aktif: branch.aktif,
      urutan: branch.urutan,
    });

    setSlugManuallyEdited(true);
    setError("");
    setNotice("");
    setModalOpen(true);
  }

  function updateField<K extends keyof BranchForm>(key: K, value: BranchForm[K]) {
    setForm((previous) => {
      const next = { ...previous, [key]: value };

      if (key === "nama" && !slugManuallyEdited) {
        next.slug = createSlug(String(value));
      }

      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const endpoint = editingBranch
        ? `/api/super-admin/branches/${editingBranch._id}`
        : "/api/super-admin/branches";

      const response = await fetch(endpoint, {
        method: editingBranch ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          slug: createSlug(form.slug),
        }),
      });

      await readResponse<Branch>(response);

      setModalOpen(false);
      setNotice(
        editingBranch
          ? "Informasi cabang berhasil diperbarui."
          : "Cabang baru berhasil ditambahkan.",
      );

      await loadBranches();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function toggleBranch(branch: Branch) {
    const action = branch.aktif ? "menonaktifkan" : "mengaktifkan";

    if (!window.confirm(`Yakin ingin ${action} cabang "${branch.nama}"?`)) {
      return;
    }

    setError("");
    setNotice("");

    try {
      const response = await fetch(`/api/super-admin/branches/${branch._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ aktif: !branch.aktif }),
      });

      await readResponse<Branch>(response);

      setNotice(`Cabang berhasil ${branch.aktif ? "dinonaktifkan" : "diaktifkan"}.`);

      await loadBranches();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="min-h-screen space-y-7 bg-[var(--sa-dasar)] p-4 text-[var(--sa-teks)] sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--sa-aksen)]">
            <Store size={15} />
            Super Admin
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Manajemen Cabang</h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--sa-halus)]">
            Kelola informasi, operasional, dan status seluruh cabang Masterpiece Barber dalam satu
            tempat.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--sa-aksen)] px-5 py-3 text-sm font-bold text-[var(--sa-di-aksen)] transition hover:bg-[var(--sa-aksen2)]"
        >
          <Plus size={18} />
          Tambah Cabang
        </button>
      </div>

      {/* Notifications */}
      {error && !modalOpen && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
        >
          <AlertCircle className="mt-0.5 shrink-0" size={18} />
          <p className="min-w-0 flex-1">{error}</p>
          <button type="button" onClick={() => setError("")} aria-label="Tutup pesan error">
            <X size={17} />
          </button>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300"
        >
          <Check className="mt-0.5 shrink-0" size={18} />
          <p className="flex-1">{notice}</p>
          <button type="button" onClick={() => setNotice("")} aria-label="Tutup pemberitahuan">
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/8 bg-[var(--sa-panel)] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--sa-halus)]">Total Cabang</span>
            <Building2 className="text-[var(--sa-aksen)]" size={20} />
          </div>
          <p className="mt-4 text-3xl font-bold">{safeBranches.length}</p>
          <p className="mt-1 text-xs text-[var(--sa-redup)]">Terdaftar dalam sistem</p>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[var(--sa-panel)] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--sa-halus)]">Cabang Aktif</span>
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <p className="mt-4 text-3xl font-bold text-emerald-400">{activeCount}</p>
          <p className="mt-1 text-xs text-[var(--sa-redup)]">Beroperasi dalam sistem</p>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[var(--sa-panel)] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--sa-halus)]">Cabang Nonaktif</span>
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          </div>
          <p className="mt-4 text-3xl font-bold text-red-400">{inactiveCount}</p>
          <p className="mt-1 text-xs text-[var(--sa-redup)]">Tidak berstatus aktif</p>
        </div>
      </div>

      {/* Branch list */}
      <section className="overflow-hidden rounded-2xl border border-white/8 bg-[var(--sa-panel)]">
        <div className="flex flex-col gap-4 border-b border-white/8 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold">Daftar Cabang</h2>
            <p className="mt-1 text-xs text-[var(--sa-redup)]">
              Menampilkan {filteredBranches.length} dari {safeBranches.length} cabang
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative block sm:min-w-64">
              <Search
                size={17}
                className="absolute top-1/2 left-3 -translate-y-1/2 text-[var(--sa-redup)]"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari nama atau alamat..."
                className="min-h-11 w-full rounded-xl border border-white/10 bg-[var(--sa-dasar)] pr-3 pl-10 text-sm outline-none transition placeholder:text-[var(--sa-redup)] focus:border-[var(--sa-aksen)]"
              />
            </label>

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="min-h-11 w-full appearance-none rounded-xl border border-white/10 bg-[var(--sa-dasar)] py-2 pr-10 pl-3 text-sm outline-none focus:border-[var(--sa-aksen)] sm:w-40"
                aria-label="Filter status cabang"
              >
                <option value="semua">Semua Status</option>
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[var(--sa-redup)]"
              />
            </div>

            <button
              type="button"
              onClick={() => void loadBranches()}
              disabled={loading}
              title="Muat ulang daftar cabang"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 text-sm transition hover:bg-white/5 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              <span className="sm:hidden">Muat Ulang</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-sm text-[var(--sa-halus)]">
            <LoaderCircle className="animate-spin text-[var(--sa-aksen)]" size={28} />
            Memuat data cabang...
          </div>
        ) : filteredBranches.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-[var(--sa-redup)]">
              <Building2 size={26} />
            </div>
            <h3 className="font-semibold">Cabang tidak ditemukan</h3>
            <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--sa-redup)]">
              {search || statusFilter !== "semua"
                ? "Coba ubah kata kunci pencarian atau filter status."
                : "Belum ada cabang yang terdaftar. Tambahkan cabang pertama untuk memulai."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/8 bg-white/[0.02] text-xs uppercase tracking-wider text-[var(--sa-redup)]">
                  <tr>
                    <th className="px-6 py-4 font-medium">Cabang</th>
                    <th className="px-6 py-4 font-medium">Alamat</th>
                    <th className="px-6 py-4 font-medium">Operasional</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 text-right font-medium">Aksi</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/6">
                  {filteredBranches.map((branch) => (
                    <tr key={branch._id} className="transition hover:bg-white/[0.02]">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[var(--sa-dasar)]">
                            {branch.foto ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={branch.foto}
                                alt={branch.nama}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Store className="text-[var(--sa-aksen)]" size={20} />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold">{branch.nama}</p>
                            <p className="mt-1 text-xs text-[var(--sa-redup)]">/{branch.slug}</p>
                          </div>
                        </div>
                      </td>

                      <td className="max-w-64 px-6 py-5">
                        <div className="flex items-start gap-2 text-[var(--sa-halus)]">
                          <MapPin className="mt-0.5 shrink-0 text-[var(--sa-aksen)]" size={15} />
                          <span className="line-clamp-2">{branch.alamat}</span>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-start gap-2 text-[var(--sa-halus)]">
                          <Clock3 className="mt-0.5 shrink-0 text-[var(--sa-aksen)]" size={15} />
                          <span>{branch.jamOperasional}</span>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <StatusBadge active={branch.aktif} />
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(branch)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium transition hover:border-[var(--sa-aksen)]/40 hover:text-[var(--sa-aksen)]"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => void toggleBranch(branch)}
                            className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                              branch.aktif
                                ? "border-red-500/20 text-red-400 hover:bg-red-500/10"
                                : "border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10"
                            }`}
                          >
                            {branch.aktif ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-3 p-4 md:hidden">
              {filteredBranches.map((branch) => (
                <article
                  key={branch._id}
                  className="rounded-xl border border-white/8 bg-[var(--sa-dasar)] p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[var(--sa-panel)]">
                      {branch.foto ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={branch.foto}
                          alt={branch.nama}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Store className="text-[var(--sa-aksen)]" size={21} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold">{branch.nama}</h3>
                      <p className="mt-1 text-xs text-[var(--sa-redup)]">/{branch.slug}</p>
                      <div className="mt-2">
                        <StatusBadge active={branch.aktif} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3 text-sm text-[var(--sa-halus)]">
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 shrink-0 text-[var(--sa-aksen)]" size={16} />
                      <span>{branch.alamat}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock3 className="mt-0.5 shrink-0 text-[var(--sa-aksen)]" size={16} />
                      <span>{branch.jamOperasional}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="shrink-0 text-[var(--sa-aksen)]" size={16} />
                      <span>{branch.whatsapp}</span>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-white/8 pt-4">
                    <button
                      type="button"
                      onClick={() => openEditModal(branch)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-xs font-semibold hover:border-[var(--sa-aksen)]/40 hover:text-[var(--sa-aksen)]"
                    >
                      <Pencil size={14} />
                      Edit Cabang
                    </button>

                    <button
                      type="button"
                      onClick={() => void toggleBranch(branch)}
                      className={`flex-1 rounded-lg border px-3 py-2.5 text-xs font-semibold ${
                        branch.aktif
                          ? "border-red-500/20 text-red-400"
                          : "border-emerald-500/20 text-emerald-400"
                      }`}
                    >
                      {branch.aktif ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <p className="text-xs leading-5 text-[var(--sa-redup)]">
        Data terakhir dimuat dari server pada {formatDate(new Date().toISOString())}.
      </p>

      {/* Create / edit modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setModalOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="branch-modal-title"
            className="my-auto max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[var(--sa-panel)] shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/8 bg-[var(--sa-panel)] px-5 py-4 sm:px-6">
              <div>
                <h2 id="branch-modal-title" className="text-lg font-bold">
                  {editingBranch ? "Edit Cabang" : "Tambah Cabang Baru"}
                </h2>
                <p className="mt-1 text-xs text-[var(--sa-redup)]">
                  Lengkapi informasi cabang di bawah ini.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={saving}
                aria-label="Tutup formulir"
                className="rounded-lg p-2 text-[var(--sa-halus)] transition hover:bg-white/5 hover:text-white disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300"
                >
                  <AlertCircle className="mt-0.5 shrink-0" size={17} />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="branch-nama" className="text-sm font-medium">
                    Nama Cabang <span className="text-[var(--sa-aksen)]">*</span>
                  </label>
                  <input
                    id="branch-nama"
                    required
                    maxLength={100}
                    value={form.nama}
                    onChange={(event) => updateField("nama", event.target.value)}
                    placeholder="Masterpiece Barber Cisurupan"
                    className="min-h-11 w-full rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-3 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="branch-slug" className="text-sm font-medium">
                    Slug URL <span className="text-[var(--sa-aksen)]">*</span>
                  </label>
                  <input
                    id="branch-slug"
                    required
                    maxLength={100}
                    pattern="[a-zA-Z0-9-]+"
                    value={form.slug}
                    onChange={(event) => {
                      setSlugManuallyEdited(true);
                      updateField("slug", event.target.value);
                    }}
                    placeholder="cabang-3"
                    className="min-h-11 w-full rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-3 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                  <p className="text-xs text-[var(--sa-redup)]">Contoh: cabang-3. Slug harus unik.</p>
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <label htmlFor="branch-alamat" className="text-sm font-medium">
                    Alamat Lengkap <span className="text-[var(--sa-aksen)]">*</span>
                  </label>
                  <textarea
                    id="branch-alamat"
                    required
                    maxLength={500}
                    rows={2}
                    value={form.alamat}
                    onChange={(event) => updateField("alamat", event.target.value)}
                    placeholder="Masukkan alamat lengkap cabang"
                    className="w-full resize-y rounded-xl border border-white/10 bg-[var(--sa-dasar)] p-3 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="branch-jam" className="text-sm font-medium">
                    Jam Operasional <span className="text-[var(--sa-aksen)]">*</span>
                  </label>
                  <input
                    id="branch-jam"
                    required
                    maxLength={200}
                    value={form.jamOperasional}
                    onChange={(event) => updateField("jamOperasional", event.target.value)}
                    placeholder="09.00–21.00 WIB"
                    className="min-h-11 w-full rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-3 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="branch-wa" className="text-sm font-medium">
                    WhatsApp <span className="text-[var(--sa-aksen)]">*</span>
                  </label>
                  <input
                    id="branch-wa"
                    required
                    maxLength={30}
                    value={form.whatsapp}
                    onChange={(event) => updateField("whatsapp", event.target.value)}
                    placeholder="6281234567890"
                    className="min-h-11 w-full rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-3 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <label htmlFor="branch-foto" className="text-sm font-medium">
                    URL Foto Cabang
                  </label>
                  <input
                    id="branch-foto"
                    type="url"
                    maxLength={2048}
                    value={form.foto}
                    onChange={(event) => updateField("foto", event.target.value)}
                    placeholder="https://..."
                    className="min-h-11 w-full rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-3 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                  <p className="text-xs text-[var(--sa-redup)]">
                    Gunakan URL gambar yang dapat diakses publik.
                  </p>
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <label htmlFor="branch-deskripsi" className="text-sm font-medium">
                    Deskripsi Cabang
                  </label>
                  <textarea
                    id="branch-deskripsi"
                    maxLength={2000}
                    rows={3}
                    value={form.deskripsi}
                    onChange={(event) => updateField("deskripsi", event.target.value)}
                    placeholder="Deskripsikan cabang dan fasilitasnya..."
                    className="w-full resize-y rounded-xl border border-white/10 bg-[var(--sa-dasar)] p-3 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="branch-urutan" className="text-sm font-medium">
                    Urutan Tampilan
                  </label>
                  <input
                    id="branch-urutan"
                    type="number"
                    min={0}
                    max={10000}
                    step={1}
                    value={form.urutan}
                    onChange={(event) => updateField("urutan", Number(event.target.value))}
                    className="min-h-11 w-full rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-3 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                </div>

                <div className="flex items-center gap-3 self-end rounded-xl border border-white/8 bg-[var(--sa-dasar)] p-3">
                  <input
                    id="branch-aktif"
                    type="checkbox"
                    checked={form.aktif}
                    onChange={(event) => updateField("aktif", event.target.checked)}
                    className="h-4 w-4 accent-[var(--sa-aksen)]"
                  />
                  <label htmlFor="branch-aktif" className="cursor-pointer">
                    <span className="block text-sm font-medium">Cabang Aktif</span>
                    <span className="mt-1 block text-xs text-[var(--sa-redup)]">
                      Cabang siap beroperasi.
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-white/8 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="min-h-11 rounded-xl border border-white/10 px-5 text-sm font-semibold transition hover:bg-white/5 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--sa-aksen)] px-5 text-sm font-bold text-[var(--sa-di-aksen)] transition hover:bg-[var(--sa-aksen2)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <LoaderCircle className="animate-spin" size={17} />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Check size={17} />
                      {editingBranch ? "Simpan Perubahan" : "Tambah Cabang"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
