"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  LoaderCircle,
  Plus,
  RefreshCw,
  Search,
  Scissors,
  UserRound,
  X,
} from "lucide-react";

type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

interface Booking {
  _id: string;
  kodeBooking: string;
  namaPelanggan: string;
  whatsappPelanggan: string;
  namaBarber: string;
  layanan: string;
  harga: number;
  tanggal: string;
  jam: string;
  catatan: string;
  status: BookingStatus;
  createdAt?: string;
}

interface Employee {
  _id: string;
  employeeId: string;
  name: string;
}

interface BookingDashboardProps {
  slug: string;
}

interface BookingForm {
  namaPelanggan: string;
  whatsappPelanggan: string;
  namaBarber: string;
  layanan: string;
  tanggal: string;
  jam: string;
  catatan: string;
}

const statuses: { value: BookingStatus | ""; label: string }[] = [
  { value: "", label: "Semua status" },
  { value: "pending", label: "Menunggu" },
  { value: "confirmed", label: "Dikonfirmasi" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Dibatalkan" },
];

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function createEmptyForm(): BookingForm {
  return {
    namaPelanggan: "",
    whatsappPelanggan: "",
    namaBarber: "",
    layanan: "",
    tanggal: getLocalDate(),
    jam: "10:00",
    catatan: "",
  };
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

function formatPrice(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function getStatusLabel(status: BookingStatus) {
  return statuses.find((item) => item.value === status)?.label ?? status;
}

function getStatusClass(status: BookingStatus) {
  switch (status) {
    case "pending":
      return "border-amber-500/30 bg-amber-500/10 text-amber-600";
    case "confirmed":
      return "border-blue-500/30 bg-blue-500/10 text-blue-600";
    case "completed":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-600";
    case "cancelled":
      return "border-red-500/30 bg-red-500/10 text-red-600";
  }
}

function uniqueBookings(items: Booking[]): Booking[] {
  const seen = new Set<string>();

  return items.filter((booking) => {
    const key = booking._id || booking.kodeBooking;

    if (!key || seen.has(key)) return false;

    seen.add(key);
    return true;
  });
}

export default function BookingDashboard({ slug }: BookingDashboardProps) {
  const isLight = slug === "cabang-1";

  const branchName =
    slug === "cabang-1" ? "Masterpiece Barber Cisurupan" : "Masterpiece Barber Tarogong Kidul";

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Loading pertama ditampilkan tanpa setState di dalam useEffect.
  const [loading, setLoading] = useState(true);
  const [employeesLoading, setEmployeesLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Mencegah permintaan POST ganda sebelum state React diperbarui.
  const submittingRef = useRef(false);

  const [form, setForm] = useState<BookingForm>(createEmptyForm);

  const surface = isLight ? "border-gray-200 bg-white" : "border-white/10 bg-[#222326]";

  const muted = isLight ? "text-gray-500" : "text-gray-400";

  const inputClass = isLight
    ? "border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus:border-[#C9A23F]"
    : "border-white/10 bg-[#18191B] text-white placeholder:text-gray-500 focus:border-[#C9A23F]";

  // Mengambil booking. Effect tidak mengubah state loading secara sinkron.
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();

    if (statusFilter) params.set("status", statusFilter);
    if (dateFilter) params.set("tanggal", dateFilter);
    if (search.trim()) params.set("search", search.trim());

    async function loadBookings() {
      try {
        const response = await fetch(`/api/admin/bookings?${params.toString()}`, {
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message ?? "Gagal mengambil data booking.");
        }

        if (controller.signal.aborted) return;

        setBookings(uniqueBookings(Array.isArray(result.data) ? result.data : []));
        setError("");
      } catch (fetchError: unknown) {
        if (
          !controller.signal.aborted &&
          fetchError instanceof Error &&
          fetchError.name !== "AbortError"
        ) {
          setError(fetchError.message || "Gagal mengambil data booking.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadBookings();

    return () => controller.abort();
  }, [statusFilter, dateFilter, search, refreshKey]);

  // Memuat daftar karyawan ketika form dibuka.
  useEffect(() => {
    if (!showForm) return;

    const controller = new AbortController();

    async function loadEmployees() {
      try {
        const response = await fetch("/api/admin/employees", {
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message ?? "Gagal memuat daftar karyawan.");
        }

        if (controller.signal.aborted) return;

        const data: unknown = result.data;

        if (!Array.isArray(data)) {
          setEmployees([]);
          return;
        }

        const activeEmployees = data.filter(
          (employee): employee is Employee =>
            typeof employee === "object" &&
            employee !== null &&
            typeof employee._id === "string" &&
            typeof employee.name === "string" &&
            typeof employee.employeeId === "string",
        );

        setEmployees(activeEmployees);
      } catch (fetchError: unknown) {
        if (
          !controller.signal.aborted &&
          fetchError instanceof Error &&
          fetchError.name !== "AbortError"
        ) {
          setError(fetchError.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setEmployeesLoading(false);
        }
      }
    }

    void loadEmployees();

    return () => controller.abort();
  }, [showForm]);

  function refreshBookings() {
    setLoading(true);
    setRefreshKey((value) => value + 1);
  }

  function toggleForm() {
    const nextShowForm = !showForm;

    setError("");
    setNotice("");

    if (nextShowForm) {
      setEmployeesLoading(true);
    }

    setShowForm(nextShowForm);
  }

  async function handleCreateBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current) return;

    if (!form.namaBarber) {
      setError("Silakan pilih karyawan yang menangani booking.");
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message ?? "Booking gagal dibuat.");
      }

      setForm(createEmptyForm());
      setShowForm(false);
      setNotice(result.message ?? "Booking berhasil dibuat.");

      // Tampilkan loading melalui event, lalu muat ulang data.
      setLoading(true);
      setRefreshKey((value) => value + 1);
    } catch (createError: unknown) {
      setError(
        createError instanceof Error
          ? createError.message
          : "Terjadi kesalahan saat membuat booking.",
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  async function updateStatus(bookingId: string, status: BookingStatus) {
    if (updatingId) return;

    setUpdatingId(bookingId);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`/api/admin/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message ?? "Status booking gagal diperbarui.");
      }

      setNotice(result.message ?? "Status booking berhasil diperbarui.");

      setLoading(true);
      setRefreshKey((value) => value + 1);
    } catch (updateError: unknown) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Terjadi kesalahan saat memperbarui status.",
      );
    } finally {
      setUpdatingId("");
    }
  }

  const completedCount = bookings.filter((booking) => booking.status === "completed").length;

  const pendingCount = bookings.filter((booking) => booking.status === "pending").length;

  return (
    <main
      className={`min-h-screen ${
        isLight ? "bg-[#F5F6F8] text-[#18191B]" : "bg-[#18191B] text-white"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <Link
          href="/admin"
          className={`mb-6 inline-flex items-center gap-2 text-sm transition hover:text-[#C9A23F] ${muted}`}
        >
          <ArrowLeft size={17} />
          Kembali ke Dashboard
        </Link>

        <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A23F]">
              Manajemen Operasional
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Booking</h1>
            <p className={`mt-2 text-sm ${muted}`}>{branchName}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={refreshBookings}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition hover:border-[#C9A23F] ${surface}`}
            >
              <RefreshCw size={16} />
              Muat Ulang
            </button>

            <button
              type="button"
              onClick={toggleForm}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C9A23F] px-4 py-3 text-sm font-semibold text-[#18191B] transition hover:bg-[#d8b654]"
            >
              {showForm ? <X size={17} /> : <Plus size={17} />}
              {showForm ? "Tutup Form" : "Tambah Booking"}
            </button>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600"
          >
            <X size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-600"
          >
            <Check size={18} className="mt-0.5 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {showForm && (
          <section className={`mb-8 rounded-2xl border p-5 sm:p-7 ${surface}`}>
            <h2 className="text-lg font-semibold">Buat Booking Baru</h2>
            <p className={`mt-1 text-sm ${muted}`}>
              Cabang mengikuti akun admin yang login. Pilih karyawan yang menangani booking ini.
            </p>

            <form
              onSubmit={handleCreateBooking}
              className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              <div className="text-sm font-medium">
                <label htmlFor="bookingBranch">Cabang</label>
                <input
                  id="bookingBranch"
                  value={branchName}
                  readOnly
                  disabled
                  className={`mt-2 w-full cursor-not-allowed rounded-xl border px-4 py-3 opacity-70 ${inputClass}`}
                />
                <p className={`mt-1 text-xs font-normal ${muted}`}>
                  Cabang ditentukan otomatis dari akun admin.
                </p>
              </div>

              <label className="text-sm font-medium">
                Nama Pelanggan *
                <input
                  required
                  maxLength={100}
                  value={form.namaPelanggan}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      namaPelanggan: event.target.value,
                    }))
                  }
                  className={`mt-2 w-full rounded-xl border px-4 py-3 outline-none ${inputClass}`}
                  placeholder="Nama pelanggan"
                />
              </label>

              <label className="text-sm font-medium">
                Nomor WhatsApp *
                <input
                  required
                  maxLength={20}
                  value={form.whatsappPelanggan}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      whatsappPelanggan: event.target.value,
                    }))
                  }
                  className={`mt-2 w-full rounded-xl border px-4 py-3 outline-none ${inputClass}`}
                  placeholder="08xxxxxxxxxx"
                />
              </label>

              <label className="text-sm font-medium">
                Karyawan / Barber *
                <select
                  required
                  value={form.namaBarber}
                  disabled={employeesLoading || employees.length === 0}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      namaBarber: event.target.value,
                    }))
                  }
                  className={`mt-2 w-full rounded-xl border px-4 py-3 outline-none disabled:cursor-not-allowed disabled:opacity-60 ${inputClass}`}
                >
                  <option value="">
                    {employeesLoading
                      ? "Memuat karyawan..."
                      : employees.length === 0
                        ? "Karyawan tidak tersedia"
                        : "Pilih karyawan"}
                  </option>
                  {employees.map((employee) => (
                    <option key={employee._id} value={employee.name}>
                      {employee.employeeId} — {employee.name}
                    </option>
                  ))}
                </select>
                <span className={`mt-1 block text-xs font-normal ${muted}`}>
                  Daftar karyawan mengikuti cabang akun admin.
                </span>
              </label>

              <label className="text-sm font-medium">
                Nama Layanan *
                <input
                  required
                  maxLength={150}
                  value={form.layanan}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      layanan: event.target.value,
                    }))
                  }
                  className={`mt-2 w-full rounded-xl border px-4 py-3 outline-none ${inputClass}`}
                  placeholder="Masukkan nama layanan"
                />
                <span className={`mt-1 block text-xs font-normal ${muted}`}>
                  Nama layanan harus sesuai data layanan aktif.
                </span>
              </label>

              <label className="text-sm font-medium">
                Tanggal *
                <input
                  required
                  type="date"
                  min={getLocalDate()}
                  value={form.tanggal}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      tanggal: event.target.value,
                    }))
                  }
                  className={`mt-2 w-full rounded-xl border px-4 py-3 outline-none ${inputClass}`}
                />
              </label>

              <label className="text-sm font-medium">
                Jam *
                <input
                  required
                  type="time"
                  value={form.jam}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      jam: event.target.value,
                    }))
                  }
                  className={`mt-2 w-full rounded-xl border px-4 py-3 outline-none ${inputClass}`}
                />
              </label>

              <label className="text-sm font-medium sm:col-span-2 lg:col-span-3">
                Catatan
                <textarea
                  maxLength={1000}
                  rows={3}
                  value={form.catatan}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      catatan: event.target.value,
                    }))
                  }
                  className={`mt-2 w-full resize-y rounded-xl border px-4 py-3 outline-none ${inputClass}`}
                  placeholder="Catatan tambahan (opsional)"
                />
              </label>

              <div className="flex flex-wrap gap-3 sm:col-span-2 lg:col-span-3">
                <button
                  disabled={submitting || employeesLoading || employees.length === 0}
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C9A23F] px-5 py-3 font-semibold text-[#18191B] transition hover:bg-[#d8b654] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting && <LoaderCircle size={17} className="animate-spin" />}
                  {submitting ? "Menyimpan..." : "Simpan Booking"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className={`rounded-xl border px-5 py-3 text-sm font-medium ${surface}`}
                >
                  Batal
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className={`rounded-2xl border p-5 ${surface}`}>
            <div className={`flex items-center gap-2 text-sm ${muted}`}>
              <CalendarDays size={17} />
              Hasil Pencarian
            </div>
            <p className="mt-3 text-3xl font-bold">{loading ? "—" : bookings.length}</p>
            <p className={`mt-1 text-xs ${muted}`}>Maksimal 200 booking per permintaan</p>
          </div>

          <div className={`rounded-2xl border p-5 ${surface}`}>
            <div className={`flex items-center gap-2 text-sm ${muted}`}>
              <Clock3 size={17} />
              Menunggu
            </div>
            <p className="mt-3 text-3xl font-bold">{loading ? "—" : pendingCount}</p>
            <p className={`mt-1 text-xs ${muted}`}>Dari booking yang sedang ditampilkan</p>
          </div>

          <div className={`rounded-2xl border p-5 ${surface}`}>
            <div className={`flex items-center gap-2 text-sm ${muted}`}>
              <Check size={17} />
              Selesai
            </div>
            <p className="mt-3 text-3xl font-bold">{loading ? "—" : completedCount}</p>
            <p className={`mt-1 text-xs ${muted}`}>Dari booking yang sedang ditampilkan</p>
          </div>
        </section>

        <section className={`overflow-hidden rounded-2xl border ${surface}`}>
          <div className="border-b border-inherit p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Daftar Booking</h2>
            <p className={`mt-1 text-sm ${muted}`}>
              Cari pelanggan dan kelola status booking cabang Anda.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-[minmax(200px,1fr)_190px_190px]">
              <label className="relative block">
                <span className="sr-only">Cari booking</span>
                <Search size={17} className={`absolute left-3 top-1/2 -translate-y-1/2 ${muted}`} />
                <input
                  value={search}
                  onChange={(event) => {
                    setLoading(true);
                    setSearch(event.target.value);
                  }}
                  className={`w-full rounded-xl border py-3 pl-10 pr-4 text-sm outline-none ${inputClass}`}
                  placeholder="Cari nama, kode, WhatsApp..."
                />
              </label>

              <label>
                <span className="sr-only">Filter status</span>
                <select
                  value={statusFilter}
                  onChange={(event) => {
                    setLoading(true);
                    setStatusFilter(event.target.value);
                  }}
                  className={`w-full rounded-xl border px-3 py-3 text-sm outline-none ${inputClass}`}
                >
                  {statuses.map((item) => (
                    <option key={item.label} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="sr-only">Filter tanggal</span>
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(event) => {
                    setLoading(true);
                    setDateFilter(event.target.value);
                  }}
                  className={`w-full rounded-xl border px-3 py-3 text-sm outline-none ${inputClass}`}
                />
              </label>
            </div>
          </div>

          {loading ? (
            <div className={`flex items-center justify-center gap-3 p-14 ${muted}`}>
              <LoaderCircle size={22} className="animate-spin" />
              Memuat data booking...
            </div>
          ) : bookings.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <Scissors size={32} className={`mx-auto ${muted}`} />
              <h3 className="mt-4 font-semibold">Booking tidak ditemukan</h3>
              <p className={`mt-2 text-sm ${muted}`}>
                Coba ubah filter pencarian atau tambahkan booking baru.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-inherit">
              {bookings.map((booking) => (
                <article key={booking._id} className="p-5 transition hover:bg-black/[0.02] sm:p-6">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-[#C9A23F]">
                          {booking.kodeBooking}
                        </span>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusClass(booking.status)}`}
                        >
                          {getStatusLabel(booking.status)}
                        </span>
                      </div>

                      <h3 className="mt-3 text-lg font-semibold">{booking.namaPelanggan}</h3>

                      <div
                        className={`mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 xl:grid-cols-3 ${muted}`}
                      >
                        <p className="flex items-center gap-2">
                          <UserRound size={16} />
                          {booking.whatsappPelanggan}
                        </p>
                        <p className="flex items-center gap-2">
                          <Scissors size={16} />
                          {booking.layanan}
                        </p>
                        <p className="flex items-center gap-2">
                          <CalendarDays size={16} />
                          {formatDate(booking.tanggal)} · {booking.jam}
                        </p>
                      </div>

                      {booking.namaBarber && (
                        <p className={`mt-3 text-sm ${muted}`}>Barber: {booking.namaBarber}</p>
                      )}

                      {booking.catatan && (
                        <p className={`mt-2 text-sm ${muted}`}>Catatan: {booking.catatan}</p>
                      )}

                      <p className="mt-4 font-semibold">{formatPrice(booking.harga)}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:max-w-64 lg:justify-end">
                      {booking.status === "pending" && (
                        <button
                          type="button"
                          disabled={Boolean(updatingId)}
                          onClick={() => updateStatus(booking._id, "confirmed")}
                          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                        >
                          {updatingId === booking._id ? (
                            <LoaderCircle size={15} className="animate-spin" />
                          ) : (
                            <Check size={15} />
                          )}
                          Konfirmasi
                        </button>
                      )}

                      {booking.status === "confirmed" && (
                        <button
                          type="button"
                          disabled={Boolean(updatingId)}
                          onClick={() => updateStatus(booking._id, "completed")}
                          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                          {updatingId === booking._id ? (
                            <LoaderCircle size={15} className="animate-spin" />
                          ) : (
                            <Check size={15} />
                          )}
                          Selesaikan
                        </button>
                      )}

                      {(booking.status === "pending" || booking.status === "confirmed") && (
                        <button
                          type="button"
                          disabled={Boolean(updatingId)}
                          onClick={() => updateStatus(booking._id, "cancelled")}
                          className={`rounded-lg border px-3 py-2 text-sm font-medium transition hover:border-red-500 hover:text-red-500 disabled:opacity-50 ${surface}`}
                        >
                          Batalkan
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className={`mt-6 text-xs ${muted}`}>
          Cabang mengikuti akun admin yang sedang login.
        </footer>
      </div>
    </main>
  );
}
