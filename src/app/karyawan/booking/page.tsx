"use client";

import {
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Filter,
  LoaderCircle,
  MessageCircle,
  RefreshCw,
  Scissors,
  Search,
  X,
  XCircle,
  ArrowUpRight,
  CalendarCheck,
  CircleAlert,
  ClipboardList,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { readApiResponse } from "@/lib/api-response";

type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";
type StatusFilter = "all" | BookingStatus;

interface EmployeeBooking {
  _id: string;
  kodeBooking: string;
  namaPelanggan: string;
  whatsappPelanggan: string;
  branchId: string;
  barberId: string;
  employeeId: string;
  namaBarber: string;
  layanan: string;
  harga: number;
  tanggal: string;
  jam: string;
  catatan: string;
  status: BookingStatus;
  createdAt?: string | null;
}

const statusLabels: Record<BookingStatus, string> = {
  pending: "Menunggu",
  confirmed: "Dikonfirmasi",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

const statusStyles: Record<BookingStatus, string> = {
  pending: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  confirmed: "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  completed: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  cancelled: "border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-300",
};

const statusDotStyles: Record<BookingStatus, string> = {
  pending: "bg-amber-500",
  confirmed: "bg-sky-500",
  completed: "bg-emerald-500",
  cancelled: "bg-red-500",
};

const allowedTransitions: Record<BookingStatus, BookingStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

const inputClass =
  "min-h-11 w-full rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] px-3.5 text-sm text-[var(--ad-teks)] outline-none transition placeholder:text-[var(--ad-redup)] focus:border-[#C9A23F] focus:ring-2 focus:ring-[#C9A23F]/15 disabled:cursor-not-allowed disabled:opacity-60";

function formatPrice(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function getDateParts(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return { day: "--", month: "---", weekday: "-" };
  }

  return {
    day: new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      timeZone: "Asia/Jakarta",
    }).format(date),
    month: new Intl.DateTimeFormat("id-ID", {
      month: "short",
      timeZone: "Asia/Jakarta",
    })
      .format(date)
      .replace(".", ""),
    weekday: new Intl.DateTimeFormat("id-ID", {
      weekday: "short",
      timeZone: "Asia/Jakarta",
    }).format(date),
  };
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function normalizeWhatsApp(value: string) {
  const number = value.replace(/\D/g, "");

  if (number.startsWith("0")) {
    return `62${number.slice(1)}`;
  }

  return number;
}

function isBookingStatus(value: unknown): value is BookingStatus {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(statusLabels, value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getUpdatedStatus(data: unknown): BookingStatus | null {
  if (!isRecord(data)) {
    return null;
  }

  return isBookingStatus(data.status) ? data.status : null;
}

function isEmployeeBookingArray(data: unknown): data is EmployeeBooking[] {
  if (!Array.isArray(data)) {
    return false;
  }

  return data.every(
    (item: unknown) =>
      isRecord(item) &&
      typeof item._id === "string" &&
      typeof item.kodeBooking === "string" &&
      typeof item.namaPelanggan === "string" &&
      typeof item.whatsappPelanggan === "string" &&
      typeof item.layanan === "string" &&
      typeof item.harga === "number" &&
      typeof item.tanggal === "string" &&
      typeof item.jam === "string" &&
      isBookingStatus(item.status),
  );
}

function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyles[status]}`}
    >
      <span className={`size-1.5 rounded-full ${statusDotStyles[status]}`} />
      {statusLabels[status]}
    </span>
  );
}

function StatCard({
  label,
  value,
  description,
  icon: Icon,
  accent,
}: {
  label: string;
  value: number;
  description: string;
  icon: typeof CalendarDays;
  accent: string;
}) {
  return (
    <div className="group rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#C9A23F]/40 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--ad-redup)]">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums">{value}</p>
        </div>

        <div className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${accent}`}>
          <Icon size={21} strokeWidth={1.8} />
        </div>
      </div>

      <p className="mt-3 text-xs text-[var(--ad-redup)]">{description}</p>
    </div>
  );
}

export default function KaryawanBookingPage() {
  const [bookings, setBookings] = useState<EmployeeBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const requestInProgress = useRef(false);

  // Otomatis mengambil booking ketika halaman pertama kali dibuka.
  // Tidak memerlukan klik tombol dari karyawan.
  useEffect(() => {
    let cancelled = false;

    async function loadInitialBookings() {
      requestInProgress.current = true;

      try {
        const response = await fetch("/api/karyawan/bookings", {
          method: "GET",
          cache: "no-store",
        });

        const result = await readApiResponse(response);

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil daftar booking.");
        }

        const data: unknown = result.data;

        if (!isEmployeeBookingArray(data)) {
          throw new Error("Format data booking tidak valid.");
        }

        if (!cancelled) {
          setBookings(data);
          setHasLoaded(true);
          setError("");
        }
      } catch (requestError: unknown) {
        if (!cancelled) {
          setError(getErrorMessage(requestError, "Terjadi kesalahan saat mengambil booking."));
        }
      } finally {
        requestInProgress.current = false;

        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadInitialBookings();

    return () => {
      cancelled = true;
    };
  }, []);

  async function loadBookings() {
    if (requestInProgress.current || updatingId) {
      return;
    }

    requestInProgress.current = true;

    if (hasLoaded) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/karyawan/bookings", {
        method: "GET",
        cache: "no-store",
      });

      const result = await readApiResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengambil daftar booking.");
      }

      const data: unknown = result.data;

      if (!isEmployeeBookingArray(data)) {
        throw new Error("Format data booking tidak valid.");
      }

      setBookings(data);
      setHasLoaded(true);
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Terjadi kesalahan saat mengambil booking."));
    } finally {
      requestInProgress.current = false;
      setLoading(false);
      setRefreshing(false);
    }
  }

  async function updateStatus(booking: EmployeeBooking, nextStatus: BookingStatus) {
    if (requestInProgress.current || updatingId || nextStatus === booking.status) {
      return;
    }

    if (!allowedTransitions[booking.status].includes(nextStatus)) {
      setError("Perubahan status tersebut tidak diizinkan.");
      return;
    }

    setUpdatingId(booking._id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/karyawan/bookings/${booking._id}`, {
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

      const updatedStatus = getUpdatedStatus(result.data);

      if (!updatedStatus) {
        throw new Error("Respons pembaruan status tidak valid.");
      }

      if (!allowedTransitions[booking.status].includes(updatedStatus)) {
        throw new Error("Server mengembalikan perubahan status yang tidak valid.");
      }

      setBookings((current) =>
        current.map((item) =>
          item._id === booking._id ? { ...item, status: updatedStatus } : item,
        ),
      );

      setSuccess(
        `Booking ${booking.kodeBooking} berhasil diubah menjadi ${statusLabels[updatedStatus]}.`,
      );
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Terjadi kesalahan saat memperbarui status."));
    } finally {
      setUpdatingId("");
    }
  }

  const pendingCount = bookings.filter((booking) => booking.status === "pending").length;

  const confirmedCount = bookings.filter((booking) => booking.status === "confirmed").length;

  const completedCount = bookings.filter((booking) => booking.status === "completed").length;

  const cancelledCount = bookings.filter((booking) => booking.status === "cancelled").length;

  const filteredBookings = bookings.filter((booking) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      !keyword ||
      booking.namaPelanggan.toLowerCase().includes(keyword) ||
      booking.kodeBooking.toLowerCase().includes(keyword) ||
      booking.layanan.toLowerCase().includes(keyword) ||
      booking.whatsappPelanggan.toLowerCase().includes(keyword);

    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <main className="min-h-screen bg-[var(--ad-latar)] px-4 py-5 text-[var(--ad-teks)] sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="relative isolate overflow-hidden rounded-3xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)]">
          <div className="absolute inset-y-0 right-0 -z-10 w-2/3 bg-[radial-gradient(ellipse_at_top_right,rgba(201,162,63,0.15),transparent_65%)]" />
          <div className="absolute right-8 top-0 hidden h-full w-px bg-gradient-to-b from-transparent via-[#C9A23F]/30 to-transparent sm:block" />

          <div className="flex flex-col gap-6 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between lg:p-9">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A23F]/30 bg-[#C9A23F]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B28B2F] dark:text-[#E3C36E]">
                <Scissors size={13} />
                Masterpiece Barber
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Booking <span className="text-[#C9A23F]">Saya</span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--ad-redup)] sm:text-base">
                Kelola antrean pelanggan yang ditugaskan kepada Anda. Periksa jadwal, hubungi
                pelanggan, dan perbarui status pengerjaan.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-[var(--ad-redup)]">
                <span className="inline-flex items-center gap-2 rounded-full border border-[var(--ad-batas)] px-3 py-2">
                  <CalendarCheck size={15} className="text-[#C9A23F]" />
                  Jadwal pelanggan
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-[var(--ad-batas)] px-3 py-2">
                  <ClipboardList size={15} className="text-[#C9A23F]" />
                  Pembaruan status
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
              <button
                type="button"
                onClick={() => void loadBookings()}
                disabled={loading || refreshing || Boolean(updatingId)}
                className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl bg-[#C9A23F] px-5 text-sm font-bold text-[#18191B] shadow-sm shadow-[#C9A23F]/10 transition hover:bg-[#D8B34F] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading || refreshing ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <RefreshCw size={17} />
                )}
                {loading
                  ? "Memuat booking..."
                  : refreshing
                    ? "Memperbarui..."
                    : "Muat ulang jadwal"}
              </button>

              {hasLoaded && (
                <p className="text-center text-xs text-[var(--ad-redup)] lg:text-right">
                  {bookings.length} booking ditugaskan
                </p>
              )}
            </div>
          </div>

          <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#C9A23F] to-transparent opacity-70" />
        </header>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Menunggu"
            value={pendingCount}
            description="Menanti konfirmasi pengerjaan"
            icon={Clock3}
            accent="bg-amber-500/10 text-amber-600 dark:text-amber-300"
          />
          <StatCard
            label="Dikonfirmasi"
            value={confirmedCount}
            description="Siap dikerjakan sesuai jadwal"
            icon={CalendarCheck}
            accent="bg-sky-500/10 text-sky-600 dark:text-sky-300"
          />
          <StatCard
            label="Selesai"
            value={completedCount}
            description="Pengerjaan telah diselesaikan"
            icon={CheckCircle2}
            accent="bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
          />
          <StatCard
            label="Dibatalkan"
            value={cancelledCount}
            description="Booking yang dibatalkan"
            icon={XCircle}
            accent="bg-red-500/10 text-red-600 dark:text-red-300"
          />
        </section>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-red-500/25 bg-red-500/5 p-4 text-sm text-red-700 dark:text-red-300"
          >
            <CircleAlert size={19} className="mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Terjadi kendala</p>
              <p className="mt-1 break-words">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Tutup pesan error"
              className="rounded-lg p-1 transition hover:bg-red-500/10"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 text-sm text-emerald-700 dark:text-emerald-300"
          >
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Perubahan berhasil disimpan</p>
              <p className="mt-1 break-words">{success}</p>
            </div>
            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Tutup pesan sukses"
              className="rounded-lg p-1 transition hover:bg-emerald-500/10"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {!hasLoaded ? (
          <section className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--ad-batas)] bg-[var(--ad-permukaan)] px-6 py-12 text-center">
            <div className="flex size-16 items-center justify-center rounded-2xl border border-[#C9A23F]/25 bg-[#C9A23F]/10 text-[#C9A23F]">
              {loading ? (
                <LoaderCircle size={30} className="animate-spin" />
              ) : (
                <CalendarDays size={30} strokeWidth={1.5} />
              )}
            </div>

            <h2 className="mt-5 text-xl font-bold">
              {loading ? "Mengambil jadwal Anda" : "Jadwal kerja Anda"}
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-[var(--ad-redup)]">
              {loading
                ? "Mohon tunggu sebentar, data booking sedang dimuat."
                : "Booking yang ditugaskan admin kepada Anda akan ditampilkan di sini."}
            </p>

            {!loading && (
              <button
                type="button"
                onClick={() => void loadBookings()}
                disabled={refreshing || Boolean(updatingId)}
                className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#C9A23F]/40 px-4 text-sm font-semibold text-[#B28B2F] transition hover:bg-[#C9A23F]/10 disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#E3C36E]"
              >
                <RefreshCw size={16} />
                Coba muat kembali
              </button>
            )}
          </section>
        ) : (
          <section className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B28B2F] dark:text-[#E3C36E]">
                  Manajemen jadwal
                </p>
                <h2 className="mt-1.5 text-xl font-bold sm:text-2xl">Daftar booking</h2>
                <p className="mt-1 text-sm text-[var(--ad-redup)]">
                  Pilih booking untuk melihat detail dan memperbarui status.
                </p>
              </div>

              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] px-3.5 py-2 text-xs font-semibold text-[var(--ad-redup)]">
                <ClipboardList size={15} />
                {filteredBookings.length} dari {bookings.length} booking
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-3 sm:grid-cols-[minmax(0,1fr)_220px] sm:p-4">
              <div className="relative">
                <Search
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ad-redup)]"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cari nama, kode booking, layanan..."
                  aria-label="Cari booking"
                  className={`${inputClass} pl-10`}
                />
              </div>

              <div className="relative">
                <Filter
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ad-redup)]"
                />
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
                  aria-label="Filter status booking"
                  className={`${inputClass} appearance-none pl-10`}
                >
                  <option value="all">Semua status</option>
                  <option value="pending">Menunggu</option>
                  <option value="confirmed">Dikonfirmasi</option>
                  <option value="completed">Selesai</option>
                  <option value="cancelled">Dibatalkan</option>
                </select>
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-8 text-center">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-[var(--ad-latar)] text-[var(--ad-redup)]">
                  <Search size={25} />
                </div>
                <h3 className="mt-4 text-lg font-bold">
                  {bookings.length === 0 ? "Belum ada booking" : "Booking tidak ditemukan"}
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--ad-redup)]">
                  {bookings.length === 0
                    ? "Booking baru akan muncul ketika admin menugaskan pelanggan kepada Anda."
                    : "Coba ubah kata kunci pencarian atau filter status."}
                </p>

                {(search || statusFilter !== "all") && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("all");
                    }}
                    className="mt-4 rounded-xl border border-[var(--ad-batas)] px-4 py-2.5 text-sm font-semibold transition hover:border-[#C9A23F]/50"
                  >
                    Hapus filter
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {filteredBookings.map((booking) => {
                  const availableTransitions = allowedTransitions[booking.status];
                  const isUpdating = updatingId === booking._id;
                  const isTerminal = availableTransitions.length === 0;
                  const dateParts = getDateParts(booking.tanggal);

                  return (
                    <article
                      key={booking._id}
                      className="group overflow-hidden rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] transition duration-200 hover:border-[#C9A23F]/40 hover:shadow-lg hover:shadow-black/[0.03]"
                    >
                      <div className="flex items-start gap-4 p-4 sm:p-5">
                        <div className="flex w-[68px] shrink-0 flex-col items-center overflow-hidden rounded-xl border border-[#C9A23F]/25 bg-[#C9A23F]/5 text-center">
                          <span className="w-full bg-[#C9A23F] px-1 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[#18191B]">
                            {dateParts.month}
                          </span>
                          <span className="py-1 text-2xl font-bold tracking-tight">
                            {dateParts.day}
                          </span>
                          <span className="pb-2 text-[10px] font-medium text-[var(--ad-redup)]">
                            {dateParts.weekday}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={booking.status} />
                            <span className="text-[11px] text-[var(--ad-redup)]">
                              #{booking.kodeBooking}
                            </span>
                          </div>

                          <h3 className="mt-2.5 break-words text-lg font-bold tracking-tight">
                            {booking.namaPelanggan}
                          </h3>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[var(--ad-redup)]">
                            <span className="inline-flex items-center gap-1.5">
                              <Clock3 size={13} />
                              {booking.jam} WIB
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Scissors size={13} />
                              {booking.layanan}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mx-4 border-t border-dashed border-[var(--ad-batas)] sm:mx-5" />

                      <div className="grid grid-cols-2 gap-3 p-4 sm:p-5">
                        <div className="min-w-0 rounded-xl bg-[var(--ad-latar)] p-3">
                          <p className="text-[11px] font-medium text-[var(--ad-redup)]">
                            Harga layanan
                          </p>
                          <p className="mt-1.5 break-words text-sm font-bold text-[#B28B2F] dark:text-[#E3C36E]">
                            {formatPrice(booking.harga)}
                          </p>
                        </div>

                        <div className="min-w-0 rounded-xl bg-[var(--ad-latar)] p-3">
                          <p className="text-[11px] font-medium text-[var(--ad-redup)]">
                            Penanggung jawab
                          </p>
                          <p className="mt-1.5 truncate text-sm font-semibold">
                            {booking.namaBarber || "Karyawan"}
                          </p>
                          {booking.employeeId && (
                            <p className="mt-0.5 truncate text-[10px] text-[var(--ad-redup)]">
                              ID: {booking.employeeId}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3 px-4 pb-4 sm:px-5 sm:pb-5">
                        <a
                          href={`https://wa.me/${normalizeWhatsApp(booking.whatsappPelanggan)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3.5 transition hover:border-emerald-500/40 hover:bg-emerald-500/10"
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
                              <MessageCircle size={16} />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                Hubungi pelanggan
                              </span>
                              <span className="mt-0.5 block truncate text-xs text-[var(--ad-redup)]">
                                {booking.whatsappPelanggan || "Nomor tidak tersedia"}
                              </span>
                            </span>
                          </span>
                          <ArrowUpRight
                            size={16}
                            className="shrink-0 text-emerald-600 dark:text-emerald-300"
                          />
                        </a>

                        {booking.catatan && (
                          <details className="group/note rounded-xl border border-[var(--ad-batas)]">
                            <summary className="cursor-pointer list-none px-3.5 py-3 text-xs font-semibold text-[var(--ad-redup)] marker:hidden">
                              <span className="inline-flex items-center gap-2">
                                <ClipboardList size={15} />
                                Lihat catatan booking
                              </span>
                            </summary>
                            <p className="border-t border-[var(--ad-batas)] px-3.5 py-3 text-sm leading-6 text-[var(--ad-teks)]">
                              {booking.catatan}
                            </p>
                          </details>
                        )}

                        <div className="rounded-xl border border-[var(--ad-batas)] p-3.5">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-xs font-bold">Status pengerjaan</p>
                            {isUpdating && (
                              <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--ad-redup)]">
                                <LoaderCircle size={13} className="animate-spin" />
                                Menyimpan
                              </span>
                            )}
                          </div>

                          {isTerminal ? (
                            <div className="mt-3 flex items-start gap-2.5 rounded-lg bg-[var(--ad-latar)] p-3">
                              <CheckCircle2
                                size={17}
                                className="mt-0.5 shrink-0 text-[var(--ad-redup)]"
                              />
                              <div>
                                <p className="text-sm font-semibold">Booking telah berakhir</p>
                                <p className="mt-1 text-xs leading-5 text-[var(--ad-redup)]">
                                  Status final dan tidak dapat diubah lagi.
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                              <select
                                aria-label={`Ubah status ${booking.kodeBooking}`}
                                className={inputClass}
                                value=""
                                disabled={isUpdating || Boolean(updatingId)}
                                onChange={(event) => {
                                  const value = event.target.value;

                                  if (
                                    isBookingStatus(value) &&
                                    availableTransitions.includes(value)
                                  ) {
                                    void updateStatus(booking, value);
                                  }
                                }}
                              >
                                <option value="">Pilih status berikutnya</option>
                                {availableTransitions.map((status) => (
                                  <option key={status} value={status}>
                                    {statusLabels[status]}
                                  </option>
                                ))}
                              </select>

                              <span className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--ad-latar)] px-3 text-xs font-medium text-[var(--ad-redup)]">
                                {booking.status === "pending" ? (
                                  <Clock3 size={15} />
                                ) : (
                                  <Check size={15} />
                                )}
                                {booking.status === "pending" ? "Menunggu" : "Dalam proses"}
                              </span>
                            </div>
                          )}

                          <p className="mt-3 text-[11px] leading-5 text-[var(--ad-redup)]">
                            Data pelanggan, harga, layanan, dan jadwal dikelola oleh admin. Anda
                            hanya dapat memperbarui status.
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
