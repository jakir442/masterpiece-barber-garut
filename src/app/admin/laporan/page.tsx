import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Activity,
  ArrowDownToLine,
  CalendarDays,
  CheckCircle2,
  CircleX,
  Clock3,
  FileBarChart,
  TrendingUp,
  Users,
} from "lucide-react";

import { requireUser } from "@/lib/authorization";
import { connectDB } from "@/lib/db";
import Booking from "@/models/booking";

export const instant = false;

type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

type ReportSearchParams = {
  startDate?: string;
  endDate?: string;
  status?: string;
};

type BookingRow = {
  _id: unknown;
  kodeBooking: string;
  namaPelanggan: string;
  whatsappPelanggan: string;
  namaBarber: string;
  layanan: string;
  harga: number;
  tanggal: Date | string;
  jam: string;
  status: BookingStatus;
};

const statusOptions: { value: BookingStatus | "all"; label: string }[] = [
  { value: "all", label: "Semua status" },
  { value: "pending", label: "Menunggu" },
  { value: "confirmed", label: "Dikonfirmasi" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Dibatalkan" },
];

const statusLabels: Record<BookingStatus, string> = {
  pending: "Menunggu",
  confirmed: "Dikonfirmasi",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

function getJakartaDate(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  return `${values.year}-${values.month}-${values.day}`;
}

function isValidDateInput(value: string | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function formatDate(value: Date | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

function getStatusClass(status: BookingStatus): string {
  switch (status) {
    case "completed":
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
    case "confirmed":
      return "bg-blue-500/10 text-blue-600 dark:text-blue-400";
    case "cancelled":
      return "bg-red-500/10 text-red-600 dark:text-red-400";
    default:
      return "bg-amber-500/10 text-amber-700 dark:text-amber-400";
  }
}

function addUtcDays(value: string, amount: number): string {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<ReportSearchParams>;
}) {
  const user = await requireUser();

  if (user.role !== "admin") {
    redirect(user.role === "super_admin" ? "/super-admin" : "/karyawan");
  }

  if (!user.branchId) {
    redirect("/login");
  }

  const params = await searchParams;
  const today = getJakartaDate(new Date());
  const defaultStartDate = `${today.slice(0, 7)}-01`;

  const startDate = isValidDateInput(params.startDate) ? params.startDate : defaultStartDate;

  const requestedEndDate = isValidDateInput(params.endDate) ? params.endDate : today;

  const endDate = requestedEndDate < startDate ? startDate : requestedEndDate;

  const selectedStatus = statusOptions.some((option) => option.value === params.status)
    ? (params.status ?? "all")
    : "all";

  await connectDB();

  const start = new Date(`${startDate}T00:00:00.000Z`);
  const endExclusive = new Date(`${addUtcDays(endDate, 1)}T00:00:00.000Z`);

  const query: Record<string, unknown> = {
    // Cabang berasal dari sesi yang terautentikasi, bukan query URL.
    branchId: user.branchId,
    tanggal: {
      $gte: start,
      $lt: endExclusive,
    },
  };

  if (selectedStatus !== "all") {
    query.status = selectedStatus;
  }

  const rawBookings = await Booking.find(query)
    .select(
      "kodeBooking namaPelanggan whatsappPelanggan namaBarber layanan harga tanggal jam status",
    )
    .sort({ tanggal: -1, jam: -1 })
    .lean();

  const bookings: BookingRow[] = rawBookings.map((booking) => ({
    _id: booking._id,
    kodeBooking: booking.kodeBooking,
    namaPelanggan: booking.namaPelanggan,
    whatsappPelanggan: booking.whatsappPelanggan,
    namaBarber: booking.namaBarber,
    layanan: booking.layanan,
    harga: booking.harga,
    tanggal: booking.tanggal,
    jam: booking.jam,
    status: booking.status,
  }));

  const totalBookings = bookings.length;
  const completedBookings = bookings.filter((booking) => booking.status === "completed");
  const pendingBookings = bookings.filter((booking) => booking.status === "pending");
  const confirmedBookings = bookings.filter((booking) => booking.status === "confirmed");
  const cancelledBookings = bookings.filter((booking) => booking.status === "cancelled");

  const estimatedRevenue = completedBookings.reduce((total, booking) => total + booking.harga, 0);

  const averageTransaction =
    completedBookings.length > 0 ? estimatedRevenue / completedBookings.length : 0;

  const completionRate =
    totalBookings > 0 ? Math.round((completedBookings.length / totalBookings) * 100) : 0;

  // Grafik menampilkan maksimal 14 hari terakhir dari rentang terpilih.
  const chartStartDate =
    addUtcDays(endDate, -13) < startDate ? startDate : addUtcDays(endDate, -13);

  const chartDays: {
    date: string;
    label: string;
    count: number;
    revenue: number;
  }[] = [];

  for (let date = chartStartDate; date <= endDate; date = addUtcDays(date, 1)) {
    const dayBookings = bookings.filter(
      (booking) => new Date(booking.tanggal).toISOString().slice(0, 10) === date,
    );

    chartDays.push({
      date,
      label: new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        timeZone: "UTC",
      }).format(new Date(`${date}T00:00:00.000Z`)),
      count: dayBookings.length,
      revenue: dayBookings
        .filter((booking) => booking.status === "completed")
        .reduce((total, booking) => total + booking.harga, 0),
    });
  }

  const maxBookings = Math.max(1, ...chartDays.map((day) => day.count));
  const maxRevenue = Math.max(1, ...chartDays.map((day) => day.revenue));

  const stats = [
    {
      title: "Total booking",
      value: formatNumber(totalBookings),
      description: "Booking dalam periode terpilih",
      icon: CalendarDays,
    },
    {
      title: "Booking selesai",
      value: formatNumber(completedBookings.length),
      description: `${completionRate}% dari booking yang ditampilkan`,
      icon: CheckCircle2,
    },
    {
      title: "Menunggu konfirmasi",
      value: formatNumber(pendingBookings.length),
      description: "Perlu ditindaklanjuti",
      icon: Clock3,
    },
    {
      title: "Estimasi pendapatan",
      value: formatCurrency(estimatedRevenue),
      description: "Hanya booking berstatus selesai",
      icon: TrendingUp,
    },
  ];

  const exportParams = new URLSearchParams({
    startDate,
    endDate,
    status: selectedStatus,
  });

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--ad-aksen)]/25 bg-[var(--ad-aksen)]/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ad-aksen)]">
            <FileBarChart size={14} />
            Laporan cabang
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Laporan operasional</h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--ad-halus)]">
            Pantau booking, tingkat penyelesaian, dan estimasi pendapatan cabang berdasarkan periode
            yang dipilih.
          </p>
        </div>

        <Link
          href={`/api/admin/reports?${exportParams.toString()}`}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--ad-aksen)] px-4 py-2.5 text-sm font-semibold text-[#18191B] transition hover:brightness-105"
        >
          <ArrowDownToLine size={17} />
          Ekspor CSV
        </Link>
      </section>

      <section className="rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays size={18} className="text-[var(--ad-aksen)]" />
          <h2 className="text-sm font-bold">Filter laporan</h2>
        </div>

        <form
          method="GET"
          action="/admin/laporan"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <label className="block">
            <span className="mb-2 block text-xs font-medium text-[var(--ad-halus)]">
              Tanggal mulai
            </span>
            <input
              type="date"
              name="startDate"
              required
              defaultValue={startDate ?? ""}
              max={endDate ?? today}
              className="min-h-11 w-full rounded-xl border border-[var(--ad-batas)] bg-transparent px-3 text-sm outline-none focus:border-[var(--ad-aksen)]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-medium text-[var(--ad-halus)]">
              Tanggal akhir
            </span>
            <input
              type="date"
              name="endDate"
              required
              defaultValue={endDate ?? today}
              min={startDate ?? ""}
              max={today}
              className="min-h-11 w-full rounded-xl border border-[var(--ad-batas)] bg-transparent px-3 text-sm outline-none focus:border-[var(--ad-aksen)]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-xs font-medium text-[var(--ad-halus)]">
              Status booking
            </span>
            <select
              name="status"
              defaultValue={selectedStatus ?? "all"}
              className="min-h-11 w-full rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] px-3 text-sm outline-none focus:border-[var(--ad-aksen)]"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="submit"
              className="min-h-11 w-full rounded-xl bg-[var(--ad-aksen)] px-4 text-sm font-semibold text-[#18191B] transition hover:brightness-105"
            >
              Terapkan filter
            </button>
          </div>
        </form>

        <p className="mt-4 text-xs leading-5 text-[var(--ad-redup)]">
          Periode: {formatDate(start)} – {formatDate(new Date(`${endDate}T00:00:00.000Z`))}. Semua
          data dibatasi pada cabang akun yang sedang login.
        </p>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold sm:text-xl">Ringkasan performa</h2>
          <p className="mt-1 text-sm text-[var(--ad-halus)]">
            Hasil berdasarkan filter laporan yang diterapkan.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <article
                key={stat.title}
                className="rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--ad-redup)]">{stat.title}</p>
                    <p className="mt-2 break-words text-xl font-bold tracking-tight sm:text-2xl">
                      {stat.value}
                    </p>
                  </div>

                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ad-aksen)]/10 text-[var(--ad-aksen)]">
                    <Icon size={19} />
                  </div>
                </div>

                <p className="mt-3 text-xs leading-5 text-[var(--ad-halus)]">{stat.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <article className="min-w-0 rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">Aktivitas booking</h2>
              <p className="mt-1 text-xs text-[var(--ad-halus)]">
                Jumlah booking per hari, maksimal 14 hari.
              </p>
            </div>
            <Activity size={19} className="text-[var(--ad-aksen)]" />
          </div>

          <div className="mt-6 flex h-52 items-end gap-2 border-b border-[var(--ad-batas)] pb-2">
            {chartDays.map((day) => (
              <div
                key={day.date}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                title={`${day.label}: ${day.count} booking`}
              >
                <span className="text-[10px] font-semibold">{day.count || ""}</span>
                <div className="flex h-[75%] w-full items-end justify-center">
                  <div
                    className="w-full max-w-7 rounded-t-md bg-[var(--ad-aksen)] transition-all"
                    style={{
                      height: `${Math.max(
                        day.count > 0 ? 8 : 0,
                        (day.count / maxBookings) * 100,
                      )}%`,
                    }}
                  />
                </div>
                <span className="w-full truncate text-center text-[9px] text-[var(--ad-redup)]">
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="min-w-0 rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">Estimasi pendapatan harian</h2>
              <p className="mt-1 text-xs text-[var(--ad-halus)]">
                Hanya harga booking yang telah selesai.
              </p>
            </div>
            <TrendingUp size={19} className="text-[var(--ad-aksen)]" />
          </div>

          <div className="mt-6 space-y-4">
            {chartDays.map((day) => (
              <div key={day.date} className="grid grid-cols-[60px_1fr] gap-3">
                <span className="pt-0.5 text-[10px] text-[var(--ad-redup)]">{day.label}</span>

                <div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[var(--ad-batas)]">
                    <div
                      className="h-full rounded-full bg-[var(--ad-aksen)]"
                      style={{
                        width: `${(day.revenue / maxRevenue) * 100}%`,
                      }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] font-medium text-[var(--ad-halus)]">
                    {formatCurrency(day.revenue)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section>
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-lg font-bold sm:text-xl">Rincian booking</h2>
            <p className="mt-1 text-sm text-[var(--ad-halus)]">
              {formatNumber(totalBookings)} booking ditemukan pada periode ini.
            </p>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {
              label: "Dikonfirmasi",
              value: confirmedBookings.length,
              icon: CheckCircle2,
            },
            {
              label: "Selesai",
              value: completedBookings.length,
              icon: Users,
            },
            {
              label: "Dibatalkan",
              value: cancelledBookings.length,
              icon: CircleX,
            },
            {
              label: "Rata-rata transaksi selesai",
              value: formatCurrency(averageTransaction),
              icon: TrendingUp,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-4"
              >
                <Icon size={16} className="text-[var(--ad-aksen)]" />
                <p className="mt-3 break-words text-base font-bold">
                  {typeof item.value === "number" ? formatNumber(item.value) : item.value}
                </p>
                <p className="mt-1 text-[10px] leading-4 text-[var(--ad-redup)]">{item.label}</p>
              </div>
            );
          })}
        </div>

        <div className="overflow-hidden rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)]">
          {bookings.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-[var(--ad-aksen)]/10 text-[var(--ad-aksen)]">
                <FileBarChart size={23} />
              </div>
              <h3 className="mt-4 text-sm font-bold">Belum ada data booking</h3>
              <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[var(--ad-halus)]">
                Tidak ada booking pada periode dan status yang dipilih. Coba ubah rentang tanggal
                atau status laporan.
              </p>
              <Link
                href="/admin/booking"
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[var(--ad-batas)] px-4 py-2.5 text-xs font-semibold transition hover:border-[var(--ad-aksen)]"
              >
                Lihat menu booking
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="border-b border-[var(--ad-batas)] bg-[var(--ad-permukaan-hover)]">
                  <tr className="text-xs text-[var(--ad-redup)]">
                    <th className="px-5 py-4 font-semibold">Booking</th>
                    <th className="px-5 py-4 font-semibold">Pelanggan</th>
                    <th className="px-5 py-4 font-semibold">Layanan</th>
                    <th className="px-5 py-4 font-semibold">Barber</th>
                    <th className="px-5 py-4 font-semibold">Jadwal</th>
                    <th className="px-5 py-4 font-semibold">Harga</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--ad-batas)]">
                  {bookings.map((booking) => (
                    <tr
                      key={String(booking._id)}
                      className="transition hover:bg-[var(--ad-permukaan-hover)]"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold">{booking.kodeBooking}</p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium">{booking.namaPelanggan}</p>
                        <p className="mt-1 text-xs text-[var(--ad-redup)]">
                          {booking.whatsappPelanggan}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="max-w-48 truncate">{booking.layanan}</p>
                      </td>

                      <td className="px-5 py-4">{booking.namaBarber}</td>

                      <td className="px-5 py-4">
                        <p>{formatDate(booking.tanggal)}</p>
                        <p className="mt-1 text-xs text-[var(--ad-redup)]">{booking.jam} WIB</p>
                      </td>

                      <td className="px-5 py-4 font-semibold">{formatCurrency(booking.harga)}</td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusClass(booking.status)}`}
                        >
                          {statusLabels[booking.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <section className="flex items-start gap-3 rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--ad-aksen)]/10 text-[var(--ad-aksen)]">
          <Activity size={19} />
        </div>
        <div>
          <h2 className="text-sm font-bold">Tentang angka pendapatan</h2>
          <p className="mt-1.5 text-xs leading-6 text-[var(--ad-halus)]">
            Estimasi pendapatan dihitung dari harga booking berstatus selesai. Sistem saat ini belum
            mencatat verifikasi pembayaran secara terpisah, sehingga angka ini tidak dapat dianggap
            sebagai laporan kas atau laba bersih.
          </p>
        </div>
      </section>
    </div>
  );
}
