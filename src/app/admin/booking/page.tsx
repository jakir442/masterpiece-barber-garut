"use client";

import {
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  LoaderCircle,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Scissors,
  Trash2,
  UserRound,
  X,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import BookingFormModal, {
  type BookingFormData,
  type BookingFormItem,
} from "@/components/admin/booking/booking-form-modal";

import { readApiResponse } from "@/lib/api-response";

type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

/**
 * BookingFormItem digunakan oleh modal untuk mengisi formulir.
 * BookingItem digunakan oleh halaman admin dan harus memiliki _id.
 */
type BookingItem = Omit<BookingFormItem, "_id" | "status"> & {
  _id: string;
  status: BookingStatus;
};

const STATUS_OPTIONS: { value: BookingStatus; label: string }[] = [
  { value: "pending", label: "Menunggu" },
  { value: "confirmed", label: "Dikonfirmasi" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Dibatalkan" },
];

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  confirmed: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  completed: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  cancelled: "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300",
};

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Menunggu",
  confirmed: "Dikonfirmasi",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatDateShort(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function getWhatsAppUrl(phone: string) {
  let normalized = phone.replace(/\D/g, "");

  if (normalized.startsWith("0")) {
    normalized = `62${normalized.slice(1)}`;
  } else if (normalized.startsWith("8")) {
    normalized = `62${normalized}`;
  }

  return `https://wa.me/${normalized}`;
}

function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status]}
    </span>
  );
}

function SummaryCard({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string;
  value: number;
  description: string;
  icon: typeof CalendarDays;
}) {
  return (
    <div className="rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-[var(--ad-redup)]">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-[var(--ad-teks)]">
            {value}
          </p>
          <p className="mt-1 text-xs text-[var(--ad-redup)]">{description}</p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ad-aksen)]/15 text-[var(--ad-teks)]">
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

export default function AdminBookingPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const [selectedBooking, setSelectedBooking] = useState<BookingItem | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [formBooking, setFormBooking] = useState<BookingItem | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const busy = saving || Boolean(updatingId) || Boolean(deletingId);

  const loadBookings = useCallback(
    async (signal: AbortSignal) => {
      try {
        const params = new URLSearchParams();

        if (search) params.set("search", search);
        if (statusFilter) params.set("status", statusFilter);
        if (dateFilter) params.set("tanggal", dateFilter);

        const query = params.toString();

        const response = await fetch(`/api/admin/bookings${query ? `?${query}` : ""}`, {
          method: "GET",
          cache: "no-store",
          signal,
        });

        const result = await readApiResponse(response);

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil data booking.");
        }

        if (!Array.isArray(result.data)) {
          throw new Error("Format data booking tidak sesuai.");
        }

        if (signal.aborted) return;

        setBookings(result.data as BookingItem[]);
        setError("");
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        if (signal.aborted) return;

        setError(err instanceof Error ? err.message : "Terjadi kesalahan saat mengambil booking.");
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [search, statusFilter, dateFilter],
  );

  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(() => {
      void loadBookings(controller.signal);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadBookings, refreshKey]);

  const summary = useMemo(
    () => ({
      total: bookings.length,
      pending: bookings.filter((item) => item.status === "pending").length,
      confirmed: bookings.filter((item) => item.status === "confirmed").length,
      completed: bookings.filter((item) => item.status === "completed").length,
    }),
    [bookings],
  );

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(searchInput.trim());
  }

  function resetFilters() {
    setSearchInput("");
    setSearch("");
    setStatusFilter("");
    setDateFilter("");
  }

  function openCreateForm() {
    setFormBooking(null);
    setFormOpen(true);
    setError("");
    setNotice("");
  }

  function openEditForm(booking: BookingItem) {
    if (booking.status === "completed" || booking.status === "cancelled") {
      setError("Booking yang sudah selesai atau dibatalkan tidak dapat diedit.");
      return;
    }

    setFormBooking(booking);
    setFormOpen(true);
    setError("");
    setNotice("");
  }

  async function saveBooking(data: BookingFormData) {
    if (saving) return;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const isEditing = Boolean(formBooking);

      const response = await fetch(
        isEditing ? `/api/admin/bookings/${formBooking!._id}` : "/api/admin/bookings",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        },
      );

      const result = await readApiResponse(response);

      if (!response.ok) {
        throw new Error(
          result.message || (isEditing ? "Gagal memperbarui booking." : "Gagal membuat booking."),
        );
      }

      setFormOpen(false);
      setFormBooking(null);

      setNotice(
        result.message || (isEditing ? "Booking berhasil diperbarui." : "Booking berhasil dibuat."),
      );

      setRefreshKey((current) => current + 1);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan booking.";

      setError(message);
      throw new Error(message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteBooking(booking: BookingItem) {
    if (busy) return;

    if (booking.status === "completed" || booking.status === "cancelled") {
      setError("Booking yang sudah selesai atau dibatalkan tidak dapat dihapus.");
      return;
    }

    const confirmed = window.confirm(
      `Hapus booking ${booking.kodeBooking} milik ${booking.namaPelanggan}?\n\nData yang dihapus tidak dapat dikembalikan.`,
    );

    if (!confirmed) return;

    setDeletingId(booking._id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`/api/admin/bookings/${booking._id}`, {
        method: "DELETE",
      });

      const result = await readApiResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Gagal menghapus booking.");
      }

      setBookings((current) => current.filter((item) => item._id !== booking._id));

      setSelectedBooking((current) => (current?._id === booking._id ? null : current));

      setNotice(result.message || "Booking berhasil dihapus.");
      setRefreshKey((current) => current + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat menghapus booking.");
    } finally {
      setDeletingId(null);
    }
  }

  async function updateStatus(booking: BookingItem, nextStatus: BookingStatus) {
    if (busy) return;

    if (
      nextStatus === "cancelled" &&
      !window.confirm(`Batalkan booking ${booking.kodeBooking} milik ${booking.namaPelanggan}?`)
    ) {
      return;
    }

    setUpdatingId(booking._id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`/api/admin/bookings/${booking._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const result = await readApiResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Gagal memperbarui status booking.");
      }

      setNotice(result.message || "Status booking berhasil diperbarui.");

      setBookings((current) =>
        current.map((item) => (item._id === booking._id ? { ...item, status: nextStatus } : item)),
      );

      setSelectedBooking((current) =>
        current?._id === booking._id ? { ...current, status: nextStatus } : current,
      );

      setRefreshKey((current) => current + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat memperbarui booking.");
    } finally {
      setUpdatingId(null);
    }
  }

  function openBooking(booking: BookingItem) {
    setSelectedBooking(booking);
    setError("");
    setNotice("");
  }

  function closeBookingDetail() {
    if (busy) return;
    setSelectedBooking(null);
  }

  const canEdit = (booking: BookingItem) =>
    booking.status === "pending" || booking.status === "confirmed";

  return (
    <div className="space-y-7">
      {/* Header halaman */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ad-redup)]">
            <CalendarDays size={15} />
            Operasional cabang
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-[var(--ad-teks)] sm:text-4xl">
            Booking
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--ad-redup)]">
            Kelola jadwal pelanggan, konfirmasi reservasi, dan pantau status booking di cabang Anda.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRefreshKey((current) => current + 1)}
            disabled={loading || busy}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] px-4 text-sm font-semibold text-[var(--ad-teks)] transition-colors hover:bg-[var(--ad-aksen)]/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Muat ulang
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            disabled={busy}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--ad-aksen)] px-4 text-sm font-semibold text-[var(--ad-di-aksen)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus size={17} />
            Tambah booking
          </button>
        </div>
      </div>

      {/* Notifikasi error */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-300"
        >
          <XCircle size={19} className="mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">{error}</div>
          <button type="button" onClick={() => setError("")} aria-label="Tutup pesan error">
            <X size={17} />
          </button>
        </div>
      )}

      {/* Notifikasi berhasil */}
      {notice && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300"
        >
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">{notice}</div>
          <button type="button" onClick={() => setNotice("")} aria-label="Tutup pesan">
            <X size={17} />
          </button>
        </div>
      )}

      {/* Ringkasan */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total booking"
          value={summary.total}
          description="Sesuai filter saat ini"
          icon={CalendarDays}
        />
        <SummaryCard
          label="Menunggu"
          value={summary.pending}
          description="Perlu ditindaklanjuti"
          icon={Clock3}
        />
        <SummaryCard
          label="Dikonfirmasi"
          value={summary.confirmed}
          description="Jadwal telah dikonfirmasi"
          icon={CheckCircle2}
        />
        <SummaryCard
          label="Selesai"
          value={summary.completed}
          description="Booking telah dilayani"
          icon={Check}
        />
      </section>

      {/* Filter */}
      <section className="rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="font-semibold text-[var(--ad-teks)]">Daftar reservasi</h2>
          <p className="mt-1 text-xs text-[var(--ad-redup)]">
            Cari berdasarkan kode booking, nama pelanggan, WhatsApp, barber, atau layanan.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_190px_190px_auto_auto]"
        >
          <label className="relative block min-w-0">
            <span className="sr-only">Cari booking</span>
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ad-redup)]"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Cari booking..."
              className="min-h-11 w-full rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-latar)] pl-10 pr-3 text-sm text-[var(--ad-teks)] outline-none transition focus:border-[var(--ad-aksen)]"
            />
          </label>

          <label className="block min-w-0">
            <span className="sr-only">Filter status</span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="min-h-11 w-full rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-latar)] px-3 text-sm text-[var(--ad-teks)] outline-none focus:border-[var(--ad-aksen)]"
            >
              <option value="">Semua status</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block min-w-0">
            <span className="sr-only">Filter tanggal</span>
            <input
              type="date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              className="min-h-11 w-full rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-latar)] px-3 text-sm text-[var(--ad-teks)] outline-none focus:border-[var(--ad-aksen)]"
            />
          </label>

          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--ad-aksen)] px-5 text-sm font-semibold text-[var(--ad-di-aksen)] transition-opacity hover:opacity-90"
          >
            <Search size={16} />
            Cari
          </button>

          <button
            type="button"
            onClick={resetFilters}
            className="min-h-11 rounded-xl border border-[var(--ad-batas)] px-4 text-sm font-medium text-[var(--ad-teks)] transition-colors hover:bg-[var(--ad-latar)]"
          >
            Reset
          </button>
        </form>
      </section>

      {/* Daftar booking */}
      <section className="overflow-hidden rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)]">
        <div className="flex flex-col justify-between gap-2 border-b border-[var(--ad-batas)] px-4 py-4 sm:flex-row sm:items-center sm:px-5">
          <div>
            <h2 className="font-semibold text-[var(--ad-teks)]">Semua booking</h2>
            <p className="mt-1 text-xs text-[var(--ad-redup)]">
              {loading ? "Memuat data..." : `${bookings.length} booking ditemukan`}
            </p>
          </div>
          <span className="inline-flex items-center gap-2 text-xs text-[var(--ad-redup)]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Data cabang aktif
          </span>
        </div>

        {loading && bookings.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-[var(--ad-redup)]">
            <LoaderCircle size={28} className="animate-spin" />
            <p className="text-sm">Memuat data booking...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--ad-latar)] text-[var(--ad-redup)]">
              <CalendarDays size={25} />
            </div>
            <h3 className="mt-4 font-semibold text-[var(--ad-teks)]">Booking tidak ditemukan</h3>
            <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--ad-redup)]">
              Belum ada booking yang sesuai dengan filter. Coba ubah pencarian atau reset filter.
            </p>
            <button
              type="button"
              onClick={openCreateForm}
              className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-[var(--ad-aksen)] px-4 text-sm font-semibold text-[var(--ad-di-aksen)]"
            >
              <Plus size={16} />
              Tambah booking
            </button>
          </div>
        ) : (
          <>
            {/* Tampilan mobile */}
            <div className="divide-y divide-[var(--ad-batas)] md:hidden">
              {bookings.map((booking) => (
                <article key={booking._id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-all text-xs font-semibold tracking-wide text-[var(--ad-aksen)]">
                        {booking.kodeBooking}
                      </p>
                      <h3 className="mt-1 break-words font-semibold text-[var(--ad-teks)]">
                        {booking.namaPelanggan}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--ad-redup)]">
                        {booking.whatsappPelanggan}
                      </p>
                    </div>
                    <StatusBadge status={booking.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-xl bg-[var(--ad-latar)] p-3">
                    <div className="min-w-0">
                      <p className="text-[11px] text-[var(--ad-redup)]">Jadwal</p>
                      <p className="mt-1 text-sm font-medium text-[var(--ad-teks)]">
                        {formatDateShort(booking.tanggal)}
                      </p>
                      <p className="text-xs text-[var(--ad-redup)]">{booking.jam} WIB</p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] text-[var(--ad-redup)]">Layanan</p>
                      <p className="mt-1 break-words text-sm font-medium text-[var(--ad-teks)]">
                        {booking.layanan}
                      </p>
                      <p className="text-xs text-[var(--ad-redup)]">{formatPrice(booking.harga)}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => openBooking(booking)}
                      className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--ad-batas)] px-3 text-xs font-semibold text-[var(--ad-teks)] hover:bg-[var(--ad-latar)]"
                    >
                      Detail
                      <ChevronRight size={15} />
                    </button>

                    {canEdit(booking) && (
                      <button
                        type="button"
                        onClick={() => openEditForm(booking)}
                        disabled={busy}
                        aria-label={`Edit ${booking.kodeBooking}`}
                        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--ad-batas)] px-3 text-xs font-semibold text-[var(--ad-teks)] disabled:opacity-50"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>
                    )}

                    <a
                      href={getWhatsAppUrl(booking.whatsappPelanggan)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-emerald-500/30 px-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                    >
                      <MessageCircle size={15} />
                      WhatsApp
                    </a>

                    {canEdit(booking) && (
                      <button
                        type="button"
                        onClick={() => void deleteBooking(booking)}
                        disabled={busy}
                        aria-label={`Hapus ${booking.kodeBooking}`}
                        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-500/30 px-3 text-xs font-semibold text-red-700 hover:bg-red-500/10 dark:text-red-300 disabled:opacity-50"
                      >
                        {deletingId === booking._id ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <Trash2 size={15} />
                        )}
                        Hapus
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {/* Tampilan desktop */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[1000px] text-left">
                <thead>
                  <tr className="border-b border-[var(--ad-batas)] bg-[var(--ad-latar)]/70">
                    {["Kode / Pelanggan", "Jadwal", "Layanan", "Harga", "Status", "Aksi"].map(
                      (label) => (
                        <th
                          key={label}
                          className="px-5 py-3.5 text-xs font-semibold text-[var(--ad-redup)]"
                        >
                          {label}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ad-batas)]">
                  {bookings.map((booking) => (
                    <tr
                      key={booking._id}
                      className="transition-colors hover:bg-[var(--ad-latar)]/60"
                    >
                      <td className="px-5 py-4">
                        <p className="text-xs font-semibold text-[var(--ad-aksen)]">
                          {booking.kodeBooking}
                        </p>
                        <p className="mt-1 font-semibold text-[var(--ad-teks)]">
                          {booking.namaPelanggan}
                        </p>
                        <p className="mt-1 text-xs text-[var(--ad-redup)]">
                          {booking.whatsappPelanggan}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-[var(--ad-teks)]">
                          {formatDateShort(booking.tanggal)}
                        </p>
                        <p className="mt-1 text-xs text-[var(--ad-redup)]">{booking.jam} WIB</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-[var(--ad-teks)]">
                          {booking.layanan}
                        </p>
                        <p className="mt-1 text-xs text-[var(--ad-redup)]">
                          {booking.employeeId
                            ? `${booking.employeeId} — ${booking.namaBarber}`
                            : booking.namaBarber || "Barber belum ditentukan"}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-[var(--ad-teks)]">
                        {formatPrice(booking.harga)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openBooking(booking)}
                            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[var(--ad-batas)] px-3 text-xs font-semibold text-[var(--ad-teks)] transition-colors hover:bg-[var(--ad-aksen)]/10"
                          >
                            Detail
                            <ChevronRight size={14} />
                          </button>

                          {canEdit(booking) && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditForm(booking)}
                                disabled={busy}
                                aria-label={`Edit ${booking.kodeBooking}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--ad-batas)] text-[var(--ad-teks)] hover:bg-[var(--ad-aksen)]/10 disabled:opacity-50"
                              >
                                <Pencil size={15} />
                              </button>

                              <button
                                type="button"
                                onClick={() => void deleteBooking(booking)}
                                disabled={busy}
                                aria-label={`Hapus ${booking.kodeBooking}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/30 text-red-700 hover:bg-red-500/10 dark:text-red-300 disabled:opacity-50"
                              >
                                {deletingId === booking._id ? (
                                  <LoaderCircle size={15} className="animate-spin" />
                                ) : (
                                  <Trash2 size={15} />
                                )}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {loading && bookings.length > 0 && (
          <div className="flex items-center justify-center gap-2 border-t border-[var(--ad-batas)] px-4 py-3 text-xs text-[var(--ad-redup)]">
            <LoaderCircle size={14} className="animate-spin" />
            Memperbarui daftar...
          </div>
        )}
      </section>

      {/* Dialog detail booking */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) {
              closeBookingDetail();
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-detail-title"
            className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 shadow-2xl sm:rounded-3xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ad-aksen)]">
                  Detail reservasi
                </p>
                <h2
                  id="booking-detail-title"
                  className="mt-2 break-all text-2xl font-semibold text-[var(--ad-teks)]"
                >
                  {selectedBooking.kodeBooking}
                </h2>
                <div className="mt-3">
                  <StatusBadge status={selectedBooking.status} />
                </div>
              </div>

              <button
                type="button"
                onClick={closeBookingDetail}
                disabled={busy}
                aria-label="Tutup detail booking"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--ad-batas)] text-[var(--ad-teks)] hover:bg-[var(--ad-latar)] disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--ad-batas)] p-4">
                <div className="flex items-center gap-2 text-xs text-[var(--ad-redup)]">
                  <UserRound size={15} />
                  Pelanggan
                </div>
                <p className="mt-2 break-words font-semibold text-[var(--ad-teks)]">
                  {selectedBooking.namaPelanggan}
                </p>
                <p className="mt-1 break-all text-sm text-[var(--ad-redup)]">
                  {selectedBooking.whatsappPelanggan}
                </p>
                <a
                  href={getWhatsAppUrl(selectedBooking.whatsappPelanggan)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
                >
                  <MessageCircle size={16} />
                  Hubungi pelanggan
                </a>
              </div>

              <div className="rounded-xl border border-[var(--ad-batas)] p-4">
                <div className="flex items-center gap-2 text-xs text-[var(--ad-redup)]">
                  <CalendarDays size={15} />
                  Jadwal
                </div>
                <p className="mt-2 font-semibold text-[var(--ad-teks)]">
                  {formatDate(selectedBooking.tanggal)}
                </p>
                <p className="mt-1 text-sm text-[var(--ad-redup)]">
                  Pukul {selectedBooking.jam} WIB
                </p>
              </div>

              <div className="rounded-xl border border-[var(--ad-batas)] p-4">
                <div className="flex items-center gap-2 text-xs text-[var(--ad-redup)]">
                  <Scissors size={15} />
                  Layanan
                </div>
                <p className="mt-2 break-words font-semibold text-[var(--ad-teks)]">
                  {selectedBooking.layanan}
                </p>
                <p className="mt-1 text-sm text-[var(--ad-redup)]">
                  {selectedBooking.namaBarber || "Barber belum ditentukan"}
                </p>
                <p className="mt-3 text-lg font-semibold text-[var(--ad-teks)]">
                  {formatPrice(selectedBooking.harga)}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--ad-batas)] p-4">
                <p className="text-xs text-[var(--ad-redup)]">Catatan pelanggan</p>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-[var(--ad-teks)]">
                  {selectedBooking.catatan || "Tidak ada catatan."}
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-[var(--ad-batas)] pt-5">
              <h3 className="font-semibold text-[var(--ad-teks)]">Tindakan booking</h3>
              <p className="mt-1 text-xs leading-5 text-[var(--ad-redup)]">
                Perubahan status akan langsung disimpan ke database.
              </p>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                {selectedBooking.status === "pending" && (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void updateStatus(selectedBooking, "confirmed")}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--ad-aksen)] px-4 text-sm font-semibold text-[var(--ad-di-aksen)] hover:opacity-90 disabled:opacity-50"
                    >
                      {updatingId === selectedBooking._id ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      Konfirmasi booking
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void updateStatus(selectedBooking, "cancelled")}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-500/30 px-4 text-sm font-semibold text-red-700 hover:bg-red-500/10 dark:text-red-300 disabled:opacity-50"
                    >
                      <XCircle size={16} />
                      Batalkan
                    </button>
                  </>
                )}

                {selectedBooking.status === "confirmed" && (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void updateStatus(selectedBooking, "completed")}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {updatingId === selectedBooking._id ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Check size={16} />
                      )}
                      Tandai selesai
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void updateStatus(selectedBooking, "cancelled")}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-500/30 px-4 text-sm font-semibold text-red-700 hover:bg-red-500/10 dark:text-red-300 disabled:opacity-50"
                    >
                      <XCircle size={16} />
                      Batalkan
                    </button>
                  </>
                )}

                {canEdit(selectedBooking) && (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => openEditForm(selectedBooking)}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--ad-batas)] px-4 text-sm font-semibold text-[var(--ad-teks)] hover:bg-[var(--ad-latar)] disabled:opacity-50"
                    >
                      <Pencil size={16} />
                      Edit booking
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void deleteBooking(selectedBooking)}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-500/30 px-4 text-sm font-semibold text-red-700 hover:bg-red-500/10 dark:text-red-300 disabled:opacity-50"
                    >
                      {deletingId === selectedBooking._id ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                      Hapus booking
                    </button>
                  </>
                )}

                {(selectedBooking.status === "completed" ||
                  selectedBooking.status === "cancelled") && (
                  <p className="rounded-xl bg-[var(--ad-latar)] px-4 py-3 text-sm text-[var(--ad-redup)]">
                    Booking ini sudah berstatus{" "}
                    <strong>{STATUS_LABELS[selectedBooking.status].toLowerCase()}</strong>. Status
                    tidak dapat diubah kembali melalui panel admin.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={closeBookingDetail}
                disabled={busy}
                className="min-h-11 rounded-xl border border-[var(--ad-batas)] px-5 text-sm font-semibold text-[var(--ad-teks)] hover:bg-[var(--ad-latar)] disabled:opacity-50"
              >
                Tutup
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Form tambah dan edit */}
      {formOpen && (
        <BookingFormModal
          key={formBooking?._id ?? "new-booking"}
          booking={formBooking}
          saving={saving}
          onClose={() => {
            if (saving) return;
            setFormOpen(false);
            setFormBooking(null);
          }}
          onSubmit={saveBooking}
        />
      )}
    </div>
  );
}
