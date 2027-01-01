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
  status: BookingStatus;
  createdAt?: string;
};

type Props = {
  initialBookings: Booking[];
  initialBranches: BranchOption[];
};

const STATUS: Record<BookingStatus, { label: string; color: string }> = {
  pending: {
    label: "Menunggu",
    color: "bg-amber-400",
  },
  confirmed: {
    label: "Dikonfirmasi",
    color: "bg-blue-400",
  },
  completed: {
    label: "Selesai",
    color: "bg-emerald-400",
  },
  cancelled: {
    label: "Dibatalkan",
    color: "bg-red-400",
  },
};

function branchIdOf(value: Booking["branchId"]) {
  return typeof value === "string" ? value : (value?._id ?? "");
}

function branchNameOf(value: Booking["branchId"]) {
  return typeof value === "string"
    ? "Cabang tidak diketahui"
    : (value?.nama ?? "Cabang tidak diketahui");
}

function dateKey(value: string) {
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

function todayKey() {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

function monthStartKey() {
  const now = new Date();

  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), "01"].join("-");
}

function StatCard({
  label,
  value,
  description,
  icon,
}: {
  label: string;
  value: string;
  description: string;
  icon: string;
}) {
  return (
    <article className="rounded-2xl border border-white/8 bg-[var(--sa-panel)] p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-[var(--sa-halus)]">{label}</p>
        <span className="flex size-10 items-center justify-center rounded-xl border border-[var(--sa-aksen)]/20 bg-[var(--sa-aksen)]/10 text-lg text-[var(--sa-aksen)]">
          {icon}
        </span>
      </div>
      <p className="mt-5 break-words text-2xl font-bold tracking-tight sm:text-3xl">{value}</p>
      <p className="mt-2 text-xs leading-5 text-[var(--sa-redup)]">{description}</p>
    </article>
  );
}

export default function ReportsManagement({ initialBookings, initialBranches }: Props) {
  const [bookings] = useState<Booking[]>(initialBookings);
  const [branches] = useState<BranchOption[]>(initialBranches);

  const [startDate, setStartDate] = useState(monthStartKey);
  const [endDate, setEndDate] = useState(todayKey);
  const [branchFilter, setBranchFilter] = useState("all");

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const date = dateKey(booking.tanggal);

      const matchesStart = !startDate || date >= startDate;
      const matchesEnd = !endDate || date <= endDate;
      const matchesBranch = branchFilter === "all" || branchIdOf(booking.branchId) === branchFilter;

      return matchesStart && matchesEnd && matchesBranch;
    });
  }, [bookings, startDate, endDate, branchFilter]);

  const metrics = useMemo(() => {
    const completed = filteredBookings.filter((booking) => booking.status === "completed");

    const pending = filteredBookings.filter((booking) => booking.status === "pending");

    const confirmed = filteredBookings.filter((booking) => booking.status === "confirmed");

    const cancelled = filteredBookings.filter((booking) => booking.status === "cancelled");

    return {
      total: filteredBookings.length,
      completed: completed.length,
      pending: pending.length,
      confirmed: confirmed.length,
      cancelled: cancelled.length,
      revenue: completed.reduce((total, booking) => total + booking.harga, 0),
      average:
        completed.length > 0
          ? completed.reduce((total, booking) => total + booking.harga, 0) / completed.length
          : 0,
    };
  }, [filteredBookings]);

  const branchReports = useMemo(() => {
    return branches
      .filter((branch) => branchFilter === "all" || branch._id === branchFilter)
      .map((branch) => {
        const items = filteredBookings.filter(
          (booking) => branchIdOf(booking.branchId) === branch._id,
        );

        const completed = items.filter((booking) => booking.status === "completed");

        return {
          ...branch,
          total: items.length,
          completed: completed.length,
          pending: items.filter((item) => item.status === "pending").length,
          cancelled: items.filter((item) => item.status === "cancelled").length,
          revenue: completed.reduce((sum, item) => sum + item.harga, 0),
        };
      })
      .sort((a, b) => b.revenue - a.revenue || b.total - a.total);
  }, [branches, filteredBookings, branchFilter]);

  const dailyReports = useMemo(() => {
    const days = new Map<
      string,
      { date: string; total: number; completed: number; revenue: number }
    >();

    for (const booking of filteredBookings) {
      const date = dateKey(booking.tanggal);
      if (!date) continue;

      const item = days.get(date) ?? {
        date,
        total: 0,
        completed: 0,
        revenue: 0,
      };

      item.total += 1;

      if (booking.status === "completed") {
        item.completed += 1;
        item.revenue += booking.harga;
      }

      days.set(date, item);
    }

    return [...days.values()].sort((a, b) => a.date.localeCompare(b.date)).slice(-14);
  }, [filteredBookings]);

  const maxRevenue = Math.max(1, ...dailyReports.map((item) => item.revenue));

  const maxBranchRevenue = Math.max(1, ...branchReports.map((item) => item.revenue));

  function resetFilters() {
    setStartDate("");
    setEndDate("");
    setBranchFilter("all");
  }

  function exportCsv() {
    const headers = [
      "Kode Booking",
      "Tanggal",
      "Jam",
      "Pelanggan",
      "WhatsApp",
      "Cabang",
      "Layanan",
      "Barber",
      "Harga",
      "Status",
    ];

    const rows = filteredBookings.map((booking) => [
      booking.kodeBooking,
      dateKey(booking.tanggal),
      booking.jam,
      booking.namaPelanggan,
      booking.whatsappPelanggan,
      branchNameOf(booking.branchId),
      booking.layanan,
      booking.namaBarber || "",
      booking.harga,
      STATUS[booking.status]?.label ?? booking.status,
    ]);

    const escapeCsv = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `laporan-masterpiece-${todayKey()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen space-y-7 bg-[var(--sa-dasar)] p-4 text-[var(--sa-teks)] sm:p-6 lg:p-8">
      <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--sa-aksen)]">
            <span aria-hidden="true">▥</span>
            Super Admin
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Laporan Bisnis</h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--sa-halus)]">
            Pantau booking, estimasi pendapatan layanan, dan perbandingan performa seluruh cabang
            Masterpiece Barber.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--sa-aksen)] px-5 py-3 text-sm font-bold text-[var(--sa-di-aksen)] transition hover:bg-[var(--sa-aksen2)]"
        >
          <span aria-hidden="true">↓</span>
          Ekspor CSV
        </button>
      </header>

      <section className="rounded-2xl border border-white/8 bg-[var(--sa-panel)] p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="font-semibold">Filter Laporan</h2>
          <p className="mt-1 text-xs text-[var(--sa-redup)]">
            Pilih periode dan cabang yang ingin dianalisis.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-2">
            <label htmlFor="report-start" className="text-sm text-[var(--sa-halus)]">
              Dari tanggal
            </label>
            <input
              id="report-start"
              type="date"
              max={endDate || undefined}
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="min-h-11 w-full rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-3 text-sm outline-none focus:border-[var(--sa-aksen)]"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="report-end" className="text-sm text-[var(--sa-halus)]">
              Sampai tanggal
            </label>
            <input
              id="report-end"
              type="date"
              min={startDate || undefined}
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="min-h-11 w-full rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-3 text-sm outline-none focus:border-[var(--sa-aksen)]"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="report-branch" className="text-sm text-[var(--sa-halus)]">
              Cabang
            </label>
            <select
              id="report-branch"
              value={branchFilter}
              onChange={(event) => setBranchFilter(event.target.value)}
              className="min-h-11 w-full rounded-xl border border-white/10 bg-[var(--sa-dasar)] px-3 text-sm outline-none focus:border-[var(--sa-aksen)]"
            >
              <option value="all">Semua Cabang</option>
              {branches.map((branch) => (
                <option key={branch._id} value={branch._id}>
                  {branch.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-11 w-full rounded-xl border border-white/10 px-4 text-sm transition hover:border-[var(--sa-aksen)]/50 hover:text-[var(--sa-aksen)]"
            >
              Reset Filter
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Booking"
          value={metrics.total.toLocaleString("id-ID")}
          description="Seluruh status pada periode terpilih"
          icon="▤"
        />
        <StatCard
          label="Estimasi Pendapatan"
          value={formatCurrency(metrics.revenue)}
          description="Akumulasi harga booking berstatus selesai"
          icon="Rp"
        />
        <StatCard
          label="Booking Selesai"
          value={metrics.completed.toLocaleString("id-ID")}
          description="Booking dengan status completed"
          icon="✓"
        />
        <StatCard
          label="Menunggu Konfirmasi"
          value={metrics.pending.toLocaleString("id-ID")}
          description={`${metrics.confirmed} booking sudah dikonfirmasi`}
          icon="◷"
        />
      </section>

      <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm leading-6 text-amber-200/90">
        <strong>Catatan pendapatan:</strong> nilai di atas merupakan estimasi berdasarkan harga
        booking berstatus selesai. Nilai ini belum memperhitungkan pembayaran aktual, diskon,
        pengembalian dana, atau biaya operasional.
      </div>

      <section className="grid gap-5 xl:grid-cols-2">
        <article className="rounded-2xl border border-white/8 bg-[var(--sa-panel)] p-5 sm:p-6">
          <div className="mb-6">
            <h2 className="font-semibold">Pendapatan Harian</h2>
            <p className="mt-1 text-xs text-[var(--sa-redup)]">
              Maksimal 14 tanggal terakhir yang memiliki booking.
            </p>
          </div>

          {dailyReports.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center text-sm text-[var(--sa-redup)]">
              Belum ada data pada periode ini.
            </div>
          ) : (
            <div className="space-y-4">
              {dailyReports.map((item) => (
                <div key={item.date} className="space-y-2">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-[var(--sa-halus)]">{formatDate(item.date)}</span>
                    <span className="text-right font-medium">{formatCurrency(item.revenue)}</span>
                  </div>
                  <div
                    className="h-2.5 overflow-hidden rounded-full bg-white/5"
                    role="img"
                    aria-label={`Pendapatan ${formatDate(item.date)}: ${formatCurrency(item.revenue)}`}
                  >
                    <div
                      className="h-full rounded-full bg-[var(--sa-aksen)] transition-all"
                      style={{
                        width: `${(item.revenue / maxRevenue) * 100}%`,
                      }}
                    />
                  </div>
                  <p className="text-[11px] text-[var(--sa-redup)]">
                    {item.total} booking · {item.completed} selesai
                  </p>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="rounded-2xl border border-white/8 bg-[var(--sa-panel)] p-5 sm:p-6">
          <div className="mb-6">
            <h2 className="font-semibold">Performa Cabang</h2>
            <p className="mt-1 text-xs text-[var(--sa-redup)]">
              Perbandingan estimasi pendapatan dan jumlah booking.
            </p>
          </div>

          {branchReports.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center text-sm text-[var(--sa-redup)]">
              Belum ada data cabang.
            </div>
          ) : (
            <div className="space-y-6">
              {branchReports.map((branch) => (
                <div key={branch._id} className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{branch.nama}</p>
                      <p className="mt-1 text-xs text-[var(--sa-redup)]">
                        {branch.total} booking · {branch.completed} selesai
                      </p>
                    </div>
                    <p className="text-right text-sm font-semibold text-[var(--sa-aksen)]">
                      {formatCurrency(branch.revenue)}
                    </p>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-[var(--sa-aksen)]"
                      style={{
                        width: `${(branch.revenue / maxBranchRevenue) * 100}%`,
                      }}
                    />
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--sa-redup)]">
                    <span>{branch.pending} menunggu</span>
                    <span>{branch.cancelled} dibatalkan</span>
                    <span>{branch.aktif ? "Cabang aktif" : "Cabang nonaktif"}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      <section className="rounded-2xl border border-white/8 bg-[var(--sa-panel)] p-5 sm:p-6">
        <div className="mb-5">
          <h2 className="font-semibold">Distribusi Status Booking</h2>
          <p className="mt-1 text-xs text-[var(--sa-redup)]">
            Komposisi booking berdasarkan status saat ini.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {STATUS_OPTIONS.map((item) => {
            const count = filteredBookings.filter(
              (booking) => booking.status === item.value,
            ).length;

            const percentage = metrics.total > 0 ? (count / metrics.total) * 100 : 0;

            return (
              <article
                key={item.value}
                className="rounded-xl border border-white/8 bg-[var(--sa-dasar)] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-[var(--sa-halus)]">{item.label}</span>
                  <span className={`size-2.5 rounded-full ${item.color}`} />
                </div>
                <p className="mt-4 text-2xl font-bold">{count}</p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-[var(--sa-redup)]">{percentage.toFixed(1)}% dari total</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-white/8 bg-[var(--sa-panel)]">
        <div className="flex flex-col justify-between gap-2 border-b border-white/8 p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <h2 className="font-semibold">Rincian Laporan</h2>
            <p className="mt-1 text-xs text-[var(--sa-redup)]">
              {filteredBookings.length} data booking sesuai filter.
            </p>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="self-start rounded-lg border border-white/10 px-3 py-2 text-xs transition hover:border-[var(--sa-aksen)]/50 hover:text-[var(--sa-aksen)] sm:self-auto"
          >
            Unduh CSV
          </button>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-medium">Tidak ada data laporan</p>
            <p className="mt-2 text-sm text-[var(--sa-redup)]">
              Coba perluas rentang tanggal atau pilih cabang lain.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/8 text-xs uppercase tracking-wider text-[var(--sa-redup)]">
                  <th className="px-5 py-4 font-medium">Tanggal</th>
                  <th className="px-5 py-4 font-medium">Kode Booking</th>
                  <th className="px-5 py-4 font-medium">Pelanggan</th>
                  <th className="px-5 py-4 font-medium">Cabang</th>
                  <th className="px-5 py-4 font-medium">Layanan</th>
                  <th className="px-5 py-4 font-medium">Harga</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {[...filteredBookings]
                  .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.jam.localeCompare(a.jam))
                  .map((booking) => (
                    <tr
                      key={booking._id}
                      className="border-b border-white/5 transition hover:bg-white/[0.025]"
                    >
                      <td className="whitespace-nowrap px-5 py-4">
                        {formatDate(booking.tanggal)}
                        <p className="mt-1 text-xs text-[var(--sa-redup)]">{booking.jam} WIB</p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-[var(--sa-aksen)]">
                        {booking.kodeBooking}
                      </td>
                      <td className="px-5 py-4">
                        <p>{booking.namaPelanggan}</p>
                        <p className="mt-1 text-xs text-[var(--sa-redup)]">{booking.whatsappPelanggan}</p>
                      </td>
                      <td className="px-5 py-4">{branchNameOf(booking.branchId)}</td>
                      <td className="px-5 py-4">{booking.layanan}</td>
                      <td className="whitespace-nowrap px-5 py-4">
                        {formatCurrency(booking.harga)}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-2 whitespace-nowrap text-xs">
                          <span
                            className={`size-2 rounded-full ${STATUS[booking.status]?.color ?? "bg-gray-400"}`}
                          />
                          {STATUS[booking.status]?.label ?? booking.status}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="text-xs leading-5 text-[var(--sa-redup)]">
        Laporan dihitung berdasarkan data booking yang tersimpan saat halaman dimuat. Untuk
        memperbarui laporan, muat ulang halaman. Data ini bukan laporan akuntansi atau bukti
        pembayaran aktual.
      </footer>
    </main>
  );
}

const STATUS_OPTIONS: {
  value: BookingStatus;
  label: string;
  color: string;
}[] = [
  { value: "pending", label: "Menunggu", color: "bg-amber-400" },
  { value: "confirmed", label: "Dikonfirmasi", color: "bg-blue-400" },
  { value: "completed", label: "Selesai", color: "bg-emerald-400" },
  { value: "cancelled", label: "Dibatalkan", color: "bg-red-400" },
];
