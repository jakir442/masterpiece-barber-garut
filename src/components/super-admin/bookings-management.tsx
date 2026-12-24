"use client";

import { useMemo, useState } from "react";

type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

type BranchOption = {
  _id: string;
  nama: string;
  slug: string;
  aktif: boolean;
};

type Booking = {
  _id: string;
  kodeBooking: string;
  namaPelanggan: string;
  whatsappPelanggan: string;
  branchId: BranchOption | string;
  namaBarber: string;
  layanan: string;
  harga: number;
  tanggal: string;
  jam: string;
  catatan: string;
  status: BookingStatus;
  createdAt?: string;
};

type BookingForm = {
  namaPelanggan: string;
  whatsappPelanggan: string;
  branchId: string;
  namaBarber: string;
  layanan: string;
  harga: string;
  tanggal: string;
  jam: string;
  catatan: string;
};

type Props = {
  initialBookings: Booking[];
  initialBranches: BranchOption[];
};

const EMPTY_FORM: BookingForm = {
  namaPelanggan: "",
  whatsappPelanggan: "",
  branchId: "",
  namaBarber: "",
  layanan: "",
  harga: "",
  tanggal: "",
  jam: "",
  catatan: "",
};

const STATUS_OPTIONS: { value: BookingStatus; label: string }[] = [
  { value: "pending", label: "Menunggu" },
  { value: "confirmed", label: "Dikonfirmasi" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Dibatalkan" },
];

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  confirmed: "border-blue-500/30 bg-blue-500/10 text-blue-400",
  completed: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  cancelled: "border-red-500/30 bg-red-500/10 text-red-400",
};

function getStatusLabel(status: BookingStatus) {
  return STATUS_OPTIONS.find((item) => item.value === status)?.label ?? status;
}

function getBranchName(branchId: Booking["branchId"]) {
  if (typeof branchId === "string") {
    return "Cabang";
  }

  return branchId?.nama ?? "Cabang tidak diketahui";
}

function getBranchId(branchId: Booking["branchId"]) {
  return typeof branchId === "string" ? branchId : (branchId?._id ?? "");
}

function getDateInputValue(value: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

function formatDate(value: string) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

async function readResponse(response: Response) {
  const result: unknown = await response.json().catch(() => ({}));

  if (!result || typeof result !== "object") {
    return {};
  }

  return result as {
    message?: string;
    data?: Booking | Booking[];
  };
}

export default function BookingsManagement({ initialBookings, initialBranches }: Props) {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [branches] = useState<BranchOption[]>(initialBranches);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [form, setForm] = useState<BookingForm>(EMPTY_FORM);

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const filteredBookings = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesSearch =
        !keyword ||
        [
          booking.kodeBooking,
          booking.namaPelanggan,
          booking.whatsappPelanggan,
          booking.namaBarber,
          booking.layanan,
          getBranchName(booking.branchId),
        ].some((value) => value?.toLowerCase().includes(keyword));

      const matchesStatus = statusFilter === "all" || booking.status === statusFilter;

      const matchesBranch =
        branchFilter === "all" || getBranchId(booking.branchId) === branchFilter;

      const matchesDate = !dateFilter || getDateInputValue(booking.tanggal) === dateFilter;

      return matchesSearch && matchesStatus && matchesBranch && matchesDate;
    });
  }, [bookings, search, statusFilter, branchFilter, dateFilter]);

  const statistics = useMemo(
    () => ({
      total: bookings.length,
      pending: bookings.filter((item) => item.status === "pending").length,
      confirmed: bookings.filter((item) => item.status === "confirmed").length,
      completed: bookings.filter((item) => item.status === "completed").length,
    }),
    [bookings],
  );

  async function loadBookings() {
    setRefreshing(true);

    try {
      const response = await fetch("/api/super-admin/bookings", {
        cache: "no-store",
      });

      const result = await readResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Gagal memuat booking.");
      }

      if (Array.isArray(result.data)) {
        setBookings(result.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data booking.");
    } finally {
      setRefreshing(false);
    }
  }

  function openCreateModal() {
    setEditingBooking(null);
    setForm({
      ...EMPTY_FORM,
      branchId: branches.find((branch) => branch.aktif)?._id ?? "",
    });
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEditModal(booking: Booking) {
    setEditingBooking(booking);

    setForm({
      namaPelanggan: booking.namaPelanggan,
      whatsappPelanggan: booking.whatsappPelanggan,
      branchId: getBranchId(booking.branchId),
      namaBarber: booking.namaBarber ?? "",
      layanan: booking.layanan,
      harga: String(booking.harga),
      tanggal: getDateInputValue(booking.tanggal),
      jam: booking.jam,
      catatan: booking.catatan ?? "",
    });

    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function updateForm<K extends keyof BookingForm>(key: K, value: BookingForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...form,
        harga: Number(form.harga),
      };

      const response = await fetch(
        editingBooking
          ? `/api/super-admin/bookings/${editingBooking._id}`
          : "/api/super-admin/bookings",
        {
          method: editingBooking ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      const result = await readResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Gagal menyimpan booking.");
      }

      setSuccess(result.message || "Booking berhasil disimpan.");
      setModalOpen(false);
      setEditingBooking(null);
      setForm(EMPTY_FORM);

      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(booking: Booking, status: BookingStatus) {
    if (booking.status === status) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/super-admin/bookings/${booking._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const result = await readResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengubah status booking.");
      }

      setSuccess(`Status booking ${booking.kodeBooking} berhasil diubah.`);
      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah status booking.");
    }
  }

  async function handleDelete(booking: Booking) {
    const confirmed = window.confirm(
      `Hapus booking ${booking.kodeBooking} milik ${booking.namaPelanggan}? Tindakan ini tidak dapat dibatalkan.`,
    );

    if (!confirmed) return;

    setDeletingId(booking._id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/super-admin/bookings/${booking._id}`, {
        method: "DELETE",
      });

      const result = await readResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Gagal menghapus booking.");
      }

      setBookings((current) => current.filter((item) => item._id !== booking._id));
      setSuccess(result.message || "Booking berhasil dihapus.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus booking.");
    } finally {
      setDeletingId("");
    }
  }

  return (
    <main className="min-h-screen space-y-6 bg-[var(--sa-dasar)] p-4 text-[var(--sa-teks)] sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--sa-aksen)]">
            Super Admin
          </p>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Manajemen Booking</h1>
          <p className="mt-2 text-sm text-[var(--sa-halus)]">
            Kelola jadwal dan reservasi pelanggan dari seluruh cabang.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadBookings()}
            disabled={refreshing}
            className="rounded-lg border border-white/10 px-4 py-2.5 text-sm transition hover:border-[var(--sa-aksen)]/50 disabled:opacity-50"
          >
            {refreshing ? "Memuat..." : "↻ Segarkan"}
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="rounded-lg bg-[var(--sa-aksen)] px-4 py-2.5 text-sm font-semibold text-[var(--sa-di-aksen)] transition hover:bg-[var(--sa-aksen2)]"
          >
            + Tambah Booking
          </button>
        </div>
      </header>

      {error && !modalOpen && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
        >
          {error}
          <button type="button" onClick={() => setError("")} className="ml-3 underline">
            Tutup
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300"
        >
          {success}
          <button type="button" onClick={() => setSuccess("")} className="ml-3 underline">
            Tutup
          </button>
        </div>
      )}

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Total Booking", value: statistics.total },
          { label: "Menunggu", value: statistics.pending },
          { label: "Dikonfirmasi", value: statistics.confirmed },
          { label: "Selesai", value: statistics.completed },
        ].map((item) => (
          <article
            key={item.label}
            className="rounded-xl border border-white/10 bg-[var(--sa-panel)] p-4 sm:p-5"
          >
            <p className="text-sm text-[var(--sa-halus)]">{item.label}</p>
            <p className="mt-3 text-2xl font-bold sm:text-3xl">{item.value}</p>
          </article>
        ))}
      </section>

      <section className="space-y-4 rounded-xl border border-white/10 bg-[var(--sa-panel)] p-4 sm:p-5">
        <div>
          <h2 className="font-semibold">Daftar Booking</h2>
          <p className="mt-1 text-sm text-[var(--sa-halus)]">
            Menampilkan {filteredBookings.length} dari {bookings.length} booking.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari kode, pelanggan, barber..."
            aria-label="Cari booking"
            className="min-w-0 rounded-lg border border-white/10 bg-[var(--sa-dasar)] px-3 py-2.5 text-sm outline-none focus:border-[var(--sa-aksen)]"
          />

          <select
            value={branchFilter}
            onChange={(event) => setBranchFilter(event.target.value)}
            aria-label="Filter cabang"
            className="rounded-lg border border-white/10 bg-[var(--sa-dasar)] px-3 py-2.5 text-sm outline-none focus:border-[var(--sa-aksen)]"
          >
            <option value="all">Semua Cabang</option>
            {branches.map((branch) => (
              <option key={branch._id} value={branch._id}>
                {branch.nama}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter status"
            className="rounded-lg border border-white/10 bg-[var(--sa-dasar)] px-3 py-2.5 text-sm outline-none focus:border-[var(--sa-aksen)]"
          >
            <option value="all">Semua Status</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <input
              type="date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              aria-label="Filter tanggal booking"
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[var(--sa-dasar)] px-3 py-2.5 text-sm outline-none focus:border-[var(--sa-aksen)]"
            />
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setBranchFilter("all");
                setDateFilter("");
              }}
              className="rounded-lg border border-white/10 px-3 text-sm transition hover:border-[var(--sa-aksen)]/50"
            >
              Reset
            </button>
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/15 px-4 py-12 text-center">
            <p className="font-medium">Booking tidak ditemukan</p>
            <p className="mt-2 text-sm text-[var(--sa-halus)]">
              Coba ubah filter atau tambahkan booking baru.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-[var(--sa-halus)]">
                    <th className="px-3 py-4 font-medium">Booking</th>
                    <th className="px-3 py-4 font-medium">Pelanggan</th>
                    <th className="px-3 py-4 font-medium">Cabang</th>
                    <th className="px-3 py-4 font-medium">Jadwal</th>
                    <th className="px-3 py-4 font-medium">Layanan</th>
                    <th className="px-3 py-4 font-medium">Status</th>
                    <th className="px-3 py-4 font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr
                      key={booking._id}
                      className="border-b border-white/5 align-top transition hover:bg-white/[0.025]"
                    >
                      <td className="px-3 py-4">
                        <p className="font-semibold text-[var(--sa-aksen)]">{booking.kodeBooking}</p>
                        <p className="mt-1 text-xs text-[var(--sa-halus)]">
                          {formatCurrency(booking.harga)}
                        </p>
                      </td>
                      <td className="px-3 py-4">
                        <p className="font-medium">{booking.namaPelanggan}</p>
                        <p className="mt-1 text-xs text-[var(--sa-halus)]">{booking.whatsappPelanggan}</p>
                      </td>
                      <td className="px-3 py-4">{getBranchName(booking.branchId)}</td>
                      <td className="px-3 py-4">
                        <p>{formatDate(booking.tanggal)}</p>
                        <p className="mt-1 text-xs text-[var(--sa-halus)]">{booking.jam} WIB</p>
                      </td>
                      <td className="px-3 py-4">
                        <p>{booking.layanan}</p>
                        <p className="mt-1 text-xs text-[var(--sa-halus)]">
                          {booking.namaBarber || "Barber belum ditentukan"}
                        </p>
                      </td>
                      <td className="px-3 py-4">
                        <select
                          value={booking.status}
                          onChange={(event) =>
                            void handleStatusChange(booking, event.target.value as BookingStatus)
                          }
                          aria-label={`Status ${booking.kodeBooking}`}
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold outline-none ${STATUS_STYLES[booking.status]}`}
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option
                              key={status.value}
                              value={status.value}
                              className="bg-[var(--sa-panel)] text-white"
                            >
                              {status.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-4">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(booking)}
                            className="rounded-md border border-white/10 px-3 py-1.5 text-xs hover:border-[var(--sa-aksen)]/60"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === booking._id}
                            onClick={() => void handleDelete(booking)}
                            className="rounded-md border border-red-500/20 px-3 py-1.5 text-xs text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                          >
                            {deletingId === booking._id ? "..." : "Hapus"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-3 xl:hidden">
              {filteredBookings.map((booking) => (
                <article
                  key={booking._id}
                  className="space-y-4 rounded-xl border border-white/10 bg-[var(--sa-dasar)] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[var(--sa-aksen)]">{booking.kodeBooking}</p>
                      <p className="mt-1 text-xs text-[var(--sa-halus)]">
                        {getBranchName(booking.branchId)}
                      </p>
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_STYLES[booking.status]}`}
                    >
                      {getStatusLabel(booking.status)}
                    </span>
                  </div>

                  <div>
                    <p className="font-semibold">{booking.namaPelanggan}</p>
                    <p className="mt-1 text-sm text-[var(--sa-halus)]">{booking.whatsappPelanggan}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-[var(--sa-halus)]">Tanggal & Jam</p>
                      <p className="mt-1">{formatDate(booking.tanggal)}</p>
                      <p>{booking.jam} WIB</p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--sa-halus)]">Layanan</p>
                      <p className="mt-1">{booking.layanan}</p>
                      <p className="text-[var(--sa-aksen)]">{formatCurrency(booking.harga)}</p>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor={`status-${booking._id}`}
                      className="mb-2 block text-xs text-[var(--sa-halus)]"
                    >
                      Ubah status
                    </label>
                    <select
                      id={`status-${booking._id}`}
                      value={booking.status}
                      onChange={(event) =>
                        void handleStatusChange(booking, event.target.value as BookingStatus)
                      }
                      className={`w-full rounded-lg border bg-[var(--sa-panel)] px-3 py-2 text-sm outline-none ${STATUS_STYLES[booking.status]}`}
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-2 border-t border-white/10 pt-3">
                    <button
                      type="button"
                      onClick={() => openEditModal(booking)}
                      className="flex-1 rounded-lg border border-white/10 px-3 py-2 text-sm hover:border-[var(--sa-aksen)]/60"
                    >
                      Edit Booking
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === booking._id}
                      onClick={() => void handleDelete(booking)}
                      className="rounded-lg border border-red-500/20 px-3 py-2 text-sm text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {deletingId === booking._id ? "Menghapus..." : "Hapus"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !loading) {
              setModalOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
            className="my-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-[var(--sa-panel)] shadow-2xl"
          >
            <header className="flex items-start justify-between border-b border-white/10 p-5 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--sa-aksen)]">
                  Booking Management
                </p>
                <h2 id="booking-modal-title" className="mt-2 text-xl font-bold">
                  {editingBooking ? "Edit Booking" : "Tambah Booking"}
                </h2>
                <p className="mt-1 text-sm text-[var(--sa-halus)]">
                  Lengkapi informasi pelanggan dan jadwal kunjungan.
                </p>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => setModalOpen(false)}
                aria-label="Tutup formulir"
                className="rounded-lg px-3 py-2 text-[var(--sa-halus)] hover:bg-white/5 hover:text-white"
              >
                ✕
              </button>
            </header>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
                >
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="namaPelanggan" className="mb-2 block text-sm">
                    Nama pelanggan *
                  </label>
                  <input
                    id="namaPelanggan"
                    required
                    maxLength={100}
                    value={form.namaPelanggan}
                    onChange={(event) => updateForm("namaPelanggan", event.target.value)}
                    placeholder="Nama lengkap"
                    className="w-full rounded-lg border border-white/10 bg-[var(--sa-dasar)] px-3 py-2.5 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                </div>

                <div>
                  <label htmlFor="whatsappPelanggan" className="mb-2 block text-sm">
                    WhatsApp *
                  </label>
                  <input
                    id="whatsappPelanggan"
                    type="tel"
                    required
                    maxLength={20}
                    value={form.whatsappPelanggan}
                    onChange={(event) => updateForm("whatsappPelanggan", event.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full rounded-lg border border-white/10 bg-[var(--sa-dasar)] px-3 py-2.5 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                </div>

                <div>
                  <label htmlFor="branchId" className="mb-2 block text-sm">
                    Cabang *
                  </label>
                  <select
                    id="branchId"
                    required
                    value={form.branchId}
                    onChange={(event) => updateForm("branchId", event.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[var(--sa-dasar)] px-3 py-2.5 text-sm outline-none focus:border-[var(--sa-aksen)]"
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
                </div>

                <div>
                  <label htmlFor="layanan" className="mb-2 block text-sm">
                    Layanan *
                  </label>
                  <input
                    id="layanan"
                    required
                    maxLength={150}
                    value={form.layanan}
                    onChange={(event) => updateForm("layanan", event.target.value)}
                    placeholder="Contoh: Haircut"
                    className="w-full rounded-lg border border-white/10 bg-[var(--sa-dasar)] px-3 py-2.5 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                </div>

                <div>
                  <label htmlFor="harga" className="mb-2 block text-sm">
                    Harga (Rp) *
                  </label>
                  <input
                    id="harga"
                    type="number"
                    required
                    min={0}
                    step={1}
                    value={form.harga}
                    onChange={(event) => updateForm("harga", event.target.value)}
                    placeholder="25000"
                    className="w-full rounded-lg border border-white/10 bg-[var(--sa-dasar)] px-3 py-2.5 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                </div>

                <div>
                  <label htmlFor="namaBarber" className="mb-2 block text-sm">
                    Nama barber
                  </label>
                  <input
                    id="namaBarber"
                    maxLength={100}
                    value={form.namaBarber}
                    onChange={(event) => updateForm("namaBarber", event.target.value)}
                    placeholder="Opsional"
                    className="w-full rounded-lg border border-white/10 bg-[var(--sa-dasar)] px-3 py-2.5 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                </div>

                <div>
                  <label htmlFor="tanggal" className="mb-2 block text-sm">
                    Tanggal *
                  </label>
                  <input
                    id="tanggal"
                    type="date"
                    required
                    value={form.tanggal}
                    onChange={(event) => updateForm("tanggal", event.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[var(--sa-dasar)] px-3 py-2.5 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                </div>

                <div>
                  <label htmlFor="jam" className="mb-2 block text-sm">
                    Jam *
                  </label>
                  <input
                    id="jam"
                    type="time"
                    required
                    value={form.jam}
                    onChange={(event) => updateForm("jam", event.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[var(--sa-dasar)] px-3 py-2.5 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="catatan" className="mb-2 block text-sm">
                    Catatan
                  </label>
                  <textarea
                    id="catatan"
                    rows={3}
                    maxLength={1000}
                    value={form.catatan}
                    onChange={(event) => updateForm("catatan", event.target.value)}
                    placeholder="Catatan tambahan dari pelanggan..."
                    className="w-full resize-y rounded-lg border border-white/10 bg-[var(--sa-dasar)] px-3 py-2.5 text-sm outline-none focus:border-[var(--sa-aksen)]"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-white/10 px-5 py-2.5 text-sm hover:bg-white/5 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-[var(--sa-aksen)] px-5 py-2.5 text-sm font-semibold text-[var(--sa-di-aksen)] transition hover:bg-[var(--sa-aksen2)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Menyimpan..." : editingBooking ? "Simpan Perubahan" : "Buat Booking"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
