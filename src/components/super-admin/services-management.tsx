"use client";

import { useMemo, useState } from "react";

type Branch = {
  _id: string;
  nama: string;
  slug: string;
  aktif: boolean;
};

type Service = {
  _id: string;
  nama: string;
  slug: string;
  kategori: string;
  deskripsi: string;
  durasiMenit: number;
  harga: number;
  cabang: Array<string | { _id: string; nama: string; slug: string }>;
  aktif: boolean;
  urutan: number;
  createdAt?: string;
  updatedAt?: string;
};

type ServiceForm = {
  nama: string;
  kategori: string;
  deskripsi: string;
  durasiMenit: string;
  harga: string;
  cabang: string[];
  aktif: boolean;
  urutan: string;
};

const EMPTY_FORM: ServiceForm = {
  nama: "",
  kategori: "Haircut",
  deskripsi: "",
  durasiMenit: "30",
  harga: "",
  cabang: [],
  aktif: true,
  urutan: "0",
};

const CATEGORIES = [
  "Haircut",
  "Hair Treatment",
  "Styling",
  "Shaving",
  "Coloring",
  "Package",
  "Lainnya",
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getBranchIds(service: Service) {
  return service.cabang.map((branch) => (typeof branch === "string" ? branch : branch._id));
}

function getBranchNames(service: Service) {
  return service.cabang
    .map((branch) => (typeof branch === "string" ? "" : branch.nama))
    .filter(Boolean);
}

function StatCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string | number;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-garis bg-white p-5">
      <p className="text-sm text-redup">{label}</p>
      <p className="mt-3 text-2xl font-bold tracking-tight text-tinta">{value}</p>
      <p className="mt-1 text-xs text-redup">{detail}</p>
    </div>
  );
}

export default function ServicesManagement({
  initialServices,
  initialBranches,
}: {
  initialServices: Service[];
  initialBranches: Branch[];
}) {
  const [services, setServices] = useState<Service[]>(initialServices);
  const [branches] = useState<Branch[]>(initialBranches);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("semua");
  const [statusFilter, setStatusFilter] = useState("semua");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ServiceForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const categories = useMemo(
    () => [...new Set(services.map((service) => service.kategori))].sort(),
    [services],
  );

  const filteredServices = useMemo(() => {
    const query = search.toLowerCase().trim();

    return services.filter((service) => {
      const matchesSearch =
        !query ||
        service.nama.toLowerCase().includes(query) ||
        service.kategori.toLowerCase().includes(query) ||
        service.deskripsi.toLowerCase().includes(query);

      const matchesCategory = categoryFilter === "semua" || service.kategori === categoryFilter;

      const matchesStatus =
        statusFilter === "semua" ||
        (statusFilter === "aktif" && service.aktif) ||
        (statusFilter === "nonaktif" && !service.aktif);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [services, search, categoryFilter, statusFilter]);

  const activeCount = services.filter((service) => service.aktif).length;
  const inactiveCount = services.length - activeCount;
  const averagePrice = services.length
    ? Math.round(services.reduce((sum, service) => sum + service.harga, 0) / services.length)
    : 0;

  function openCreateModal() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      cabang: branches.filter((branch) => branch.aktif).map((branch) => branch._id),
    });
    setError("");
    setModalOpen(true);
  }

  function openEditModal(service: Service) {
    setEditingId(service._id);
    setForm({
      nama: service.nama,
      kategori: service.kategori,
      deskripsi: service.deskripsi,
      durasiMenit: String(service.durasiMenit),
      harga: String(service.harga),
      cabang: getBranchIds(service),
      aktif: service.aktif,
      urutan: String(service.urutan ?? 0),
    });
    setError("");
    setModalOpen(true);
  }

  function updateForm<K extends keyof ServiceForm>(key: K, value: ServiceForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleBranch(branchId: string) {
    setForm((current) => ({
      ...current,
      cabang: current.cabang.includes(branchId)
        ? current.cabang.filter((id) => id !== branchId)
        : [...current.cabang, branchId],
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!form.nama.trim()) {
      setError("Nama layanan wajib diisi.");
      return;
    }

    const harga = Number(form.harga);
    const durasiMenit = Number(form.durasiMenit);
    const urutan = Number(form.urutan);

    if (!Number.isFinite(harga) || harga < 0) {
      setError("Harga harus berupa angka nol atau lebih.");
      return;
    }

    if (!Number.isInteger(durasiMenit) || durasiMenit < 1) {
      setError("Durasi harus berupa bilangan bulat lebih dari nol.");
      return;
    }

    if (!Number.isInteger(urutan) || urutan < 0) {
      setError("Urutan harus berupa bilangan bulat nol atau lebih.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        nama: form.nama.trim(),
        slug: slugify(form.nama),
        kategori: form.kategori,
        deskripsi: form.deskripsi.trim(),
        durasiMenit,
        harga,
        cabang: form.cabang,
        aktif: form.aktif,
        urutan,
      };

      const response = await fetch(
        editingId ? `/api/super-admin/services/${editingId}` : "/api/super-admin/services",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.message || result?.error || "Gagal menyimpan layanan. Periksa API layanan.",
        );
      }

      const savedService = result?.data ?? result?.service;

      if (savedService) {
        setServices((current) => {
          const normalized = {
            ...savedService,
            cabang: form.cabang.map((id) => {
              const branch = branches.find((item) => item._id === id);
              return branch ? { _id: branch._id, nama: branch.nama, slug: branch.slug } : id;
            }),
          } as Service;

          if (editingId) {
            return current.map((item) => (item._id === editingId ? normalized : item));
          }

          return [...current, normalized].sort(
            (a, b) => a.urutan - b.urutan || a.nama.localeCompare(b.nama),
          );
        });
      } else {
        window.location.reload();
        return;
      }

      setModalOpen(false);
      setForm(EMPTY_FORM);
      setEditingId(null);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Terjadi kesalahan saat menyimpan layanan.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(service: Service) {
    const confirmed = window.confirm(
      `Hapus layanan "${service.nama}"? Tindakan ini tidak dapat dibatalkan.`,
    );

    if (!confirmed) return;

    setDeletingId(service._id);
    setError("");

    try {
      const response = await fetch(`/api/super-admin/services/${service._id}`, {
        method: "DELETE",
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.message || result?.error || "Gagal menghapus layanan.");
      }

      setServices((current) => current.filter((item) => item._id !== service._id));
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Terjadi kesalahan saat menghapus layanan.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="min-w-0 space-y-7 pb-10">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-aksen">
            Pengelolaan bisnis
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-tinta">Manajemen Layanan</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-redup">
            Atur katalog layanan, harga, durasi pengerjaan, dan cabang tempat layanan tersedia.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--sa-aksen)] px-5 py-3 text-sm font-semibold text-[var(--sa-di-aksen)] transition hover:bg-[var(--sa-aksen2)] hover:text-[var(--sa-di-aksen)]"
        >
          <span className="text-lg leading-none">+</span>
          Tambah Layanan
        </button>
      </section>

      {error && !modalOpen && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total layanan"
          value={services.length}
          detail="Seluruh layanan terdaftar"
        />
        <StatCard label="Layanan aktif" value={activeCount} detail="Tampil untuk pemesanan" />
        <StatCard
          label="Layanan nonaktif"
          value={inactiveCount}
          detail="Tidak ditawarkan saat ini"
        />
        <StatCard
          label="Rata-rata harga"
          value={formatCurrency(averagePrice)}
          detail="Dihitung dari semua layanan"
        />
      </section>

      <section className="rounded-2xl border border-garis bg-white p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_190px_170px]">
          <label className="block">
            <span className="mb-2 block text-xs font-semibold text-redup">Cari layanan</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Nama, kategori, atau deskripsi..."
              className="w-full rounded-xl border border-garis bg-terang px-4 py-3 text-sm text-tinta outline-none transition placeholder:text-redup focus:border-aksen"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-semibold text-redup">Kategori</span>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="w-full rounded-xl border border-garis bg-terang px-3 py-3 text-sm text-tinta outline-none focus:border-aksen"
            >
              <option value="semua">Semua kategori</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-semibold text-redup">Status</span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="w-full rounded-xl border border-garis bg-terang px-3 py-3 text-sm text-tinta outline-none focus:border-aksen"
            >
              <option value="semua">Semua status</option>
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-garis pt-4">
          <p className="text-sm text-redup">
            Menampilkan <span className="font-semibold text-tinta">{filteredServices.length}</span>{" "}
            dari {services.length} layanan
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategoryFilter("semua");
              setStatusFilter("semua");
            }}
            className="text-sm font-semibold text-tinta underline decoration-aksen underline-offset-4"
          >
            Reset filter
          </button>
        </div>
      </section>

      {filteredServices.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-garis bg-white px-5 py-16 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-terang text-2xl text-tinta">
            ✂
          </div>
          <h2 className="mt-4 text-lg font-bold text-tinta">
            {services.length === 0 ? "Belum ada layanan" : "Layanan tidak ditemukan"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-redup">
            {services.length === 0
              ? "Tambahkan layanan pertama agar katalog layanan dapat dikelola dari dashboard."
              : "Coba gunakan kata kunci atau filter yang berbeda."}
          </p>
          {services.length === 0 && (
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 rounded-xl bg-[var(--sa-aksen)] px-5 py-3 text-sm font-semibold text-[var(--sa-di-aksen)] hover:bg-[var(--sa-aksen2)] hover:text-[var(--sa-di-aksen)]"
            >
              Tambah Layanan Pertama
            </button>
          )}
        </section>
      ) : (
        <section className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {filteredServices.map((service) => {
            const branchNames = getBranchNames(service);

            return (
              <article
                key={service._id}
                className="flex min-w-0 flex-col rounded-2xl border border-garis bg-white p-5 transition hover:border-aksen/60 hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="inline-flex rounded-lg bg-terang px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-redup">
                      {service.kategori}
                    </span>
                    <h2 className="mt-3 break-words text-lg font-bold text-tinta">
                      {service.nama}
                    </h2>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      service.aktif ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {service.aktif ? "Aktif" : "Nonaktif"}
                  </span>
                </div>

                <p className="mt-3 line-clamp-3 min-h-[60px] text-sm leading-5 text-redup">
                  {service.deskripsi || "Belum ada deskripsi layanan."}
                </p>

                <div className="mt-5 flex items-end justify-between gap-3 border-b border-garis pb-5">
                  <div>
                    <p className="text-xs text-redup">Harga layanan</p>
                    <p className="mt-1 text-xl font-bold text-tinta">
                      {formatCurrency(service.harga)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-redup">Durasi</p>
                    <p className="mt-1 text-sm font-semibold text-tinta">
                      {service.durasiMenit} menit
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-semibold text-redup">Tersedia di cabang</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {branchNames.length ? (
                      branchNames.map((name) => (
                        <span
                          key={name}
                          className="rounded-lg border border-garis px-2.5 py-1.5 text-xs text-tinta"
                        >
                          {name}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-redup">
                        {service.cabang.length
                          ? "Informasi cabang belum dimuat"
                          : "Belum ditentukan"}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(service)}
                    className="flex-1 rounded-xl border border-garis px-4 py-2.5 text-sm font-semibold text-tinta transition hover:border-aksen hover:bg-terang"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === service._id}
                    onClick={() => void handleDelete(service)}
                    className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === service._id ? "Menghapus..." : "Hapus"}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setModalOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
            className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-aksen">
                  Katalog layanan
                </p>
                <h2 id="service-modal-title" className="mt-2 text-xl font-bold text-tinta">
                  {editingId ? "Edit Layanan" : "Tambah Layanan"}
                </h2>
                <p className="mt-1 text-sm text-redup">Isi informasi layanan dengan benar.</p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                aria-label="Tutup formulir"
                className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-garis text-xl text-redup hover:bg-terang"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-sm font-semibold text-tinta">
                    Nama layanan *
                  </span>
                  <input
                    required
                    maxLength={100}
                    value={form.nama}
                    onChange={(event) => updateForm("nama", event.target.value)}
                    placeholder="Contoh: Classic Haircut"
                    className="w-full rounded-xl border border-garis px-4 py-3 text-sm text-tinta outline-none focus:border-aksen"
                  />
                  <span className="mt-1 block text-xs text-redup">
                    Slug: {slugify(form.nama) || "nama-layanan"}
                  </span>
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-tinta">Kategori *</span>
                  <select
                    required
                    value={form.kategori}
                    onChange={(event) => updateForm("kategori", event.target.value)}
                    className="w-full rounded-xl border border-garis bg-white px-3 py-3 text-sm text-tinta outline-none focus:border-aksen"
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-tinta">
                    Durasi (menit) *
                  </span>
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={form.durasiMenit}
                    onChange={(event) => updateForm("durasiMenit", event.target.value)}
                    className="w-full rounded-xl border border-garis px-4 py-3 text-sm text-tinta outline-none focus:border-aksen"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-tinta">Harga (Rp) *</span>
                  <input
                    required
                    type="number"
                    min="0"
                    step="1000"
                    value={form.harga}
                    onChange={(event) => updateForm("harga", event.target.value)}
                    placeholder="35000"
                    className="w-full rounded-xl border border-garis px-4 py-3 text-sm text-tinta outline-none focus:border-aksen"
                  />
                  {form.harga !== "" && Number(form.harga) >= 0 && (
                    <span className="mt-1 block text-xs text-redup">
                      {formatCurrency(Number(form.harga))}
                    </span>
                  )}
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-tinta">Urutan tampil</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.urutan}
                    onChange={(event) => updateForm("urutan", event.target.value)}
                    className="w-full rounded-xl border border-garis px-4 py-3 text-sm text-tinta outline-none focus:border-aksen"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-sm font-semibold text-tinta">Deskripsi</span>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={form.deskripsi}
                    onChange={(event) => updateForm("deskripsi", event.target.value)}
                    placeholder="Jelaskan layanan yang didapat pelanggan..."
                    className="w-full resize-y rounded-xl border border-garis px-4 py-3 text-sm leading-6 text-tinta outline-none focus:border-aksen"
                  />
                </label>
              </div>

              <fieldset>
                <legend className="text-sm font-semibold text-tinta">Ketersediaan cabang</legend>
                <p className="mt-1 text-xs text-redup">
                  Pilih satu atau beberapa cabang yang menyediakan layanan ini.
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {branches.map((branch) => (
                    <label
                      key={branch._id}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                        form.cabang.includes(branch._id)
                          ? "border-aksen bg-amber-50/50"
                          : "border-garis hover:bg-terang"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={form.cabang.includes(branch._id)}
                        onChange={() => toggleBranch(branch._id)}
                        className="size-4 accent-[var(--sa-aksen)]"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-tinta">
                          {branch.nama}
                        </span>
                        <span className="mt-0.5 block text-xs text-redup">{branch.slug}</span>
                      </span>
                      {!branch.aktif && <span className="text-[10px] text-redup">Nonaktif</span>}
                    </label>
                  ))}
                </div>
                {branches.length === 0 && (
                  <p className="mt-2 text-sm text-redup">Belum ada cabang yang terdaftar.</p>
                )}
              </fieldset>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-garis p-4">
                <input
                  type="checkbox"
                  checked={form.aktif}
                  onChange={(event) => updateForm("aktif", event.target.checked)}
                  className="mt-0.5 size-4 accent-[var(--sa-aksen)]"
                />
                <span>
                  <span className="block text-sm font-semibold text-tinta">Aktifkan layanan</span>
                  <span className="mt-1 block text-xs leading-5 text-redup">
                    Layanan aktif dapat ditampilkan pada katalog publik.
                  </span>
                </span>
              </label>

              <div className="flex flex-col-reverse gap-3 border-t border-garis pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-garis px-5 py-3 text-sm font-semibold text-tinta hover:bg-terang disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[var(--sa-aksen)] px-6 py-3 text-sm font-semibold text-[var(--sa-di-aksen)] transition hover:bg-[var(--sa-aksen2)] hover:text-[var(--sa-di-aksen)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Layanan"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
