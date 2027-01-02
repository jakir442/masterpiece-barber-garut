"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Filter,
  MessageCircle,
  MessageSquareText,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Star,
  ThumbsUp,
} from "lucide-react";

type EmployeeReview = {
  id: string;
  bookingId: string | null;
  barberProfileId: string;
  namaBarber: string;
  branchId: string;
  namaCabang: string;
  rating: number;
  komentar: string;
  namaPelanggan: string;
  balasan: string;
  dibalasAt: string | null;
  komentarDisembunyikan: boolean;
  alasanModerasi: string;
  dimoderasiAt: string | null;
  createdAt: string;
};

type ReviewFilter = "all" | "replied" | "unreplied" | "hidden";

const inputClass =
  "w-full rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-latar)] px-3.5 py-3 text-sm text-[var(--ad-teks)] outline-none transition placeholder:text-[var(--ad-redup)] focus:border-[#C9A23F] focus:ring-2 focus:ring-[#C9A23F]/15";

async function readResponse(response: Response): Promise<{
  message?: string;
  data?: unknown;
}> {
  try {
    const result: unknown = await response.json();

    if (result && typeof result === "object" && !Array.isArray(result)) {
      return result as { message?: string; data?: unknown };
    }
  } catch {
    // Respons server mungkin bukan JSON.
  }

  return {};
}

function isReviewArray(value: unknown): value is EmployeeReview[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        item &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        typeof item.rating === "number" &&
        typeof item.namaPelanggan === "string",
    )
  );
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function StarRating({ value, size = 17 }: { value: number; size?: number }) {
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`Rating ${value} dari 5 bintang`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={size}
          className={index < value ? "fill-[#C9A23F] text-[#C9A23F]" : "text-[var(--ad-batas)]"}
        />
      ))}
    </div>
  );
}

function StatCard({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string;
  value: string;
  description: string;
  icon: typeof Star;
}) {
  return (
    <article className="rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--ad-redup)]">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
        </div>
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#C9A23F]/25 bg-[#C9A23F]/10 text-[#B28B2F] dark:text-[#E3C36E]">
          <Icon size={21} />
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-[var(--ad-redup)]">{description}</p>
    </article>
  );
}

export default function KaryawanUlasanPage() {
  const [reviews, setReviews] = useState<EmployeeReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeActionId, setActiveActionId] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [moderationDrafts, setModerationDrafts] = useState<Record<string, string>>({});

  const loadReviews = useCallback(async (manual = false) => {
    if (manual) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/karyawan/ulasan", {
        method: "GET",
        cache: "no-store",
      });

      const result = await readResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengambil daftar ulasan.");
      }

      if (!isReviewArray(result.data)) {
        throw new Error("Format data ulasan tidak valid.");
      }

      setReviews(result.data);
      setReplyDrafts(
        Object.fromEntries(result.data.map((review) => [review.id, review.balasan || ""])),
      );
      setModerationDrafts(
        Object.fromEntries(result.data.map((review) => [review.id, review.alasanModerasi || ""])),
      );
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Terjadi kesalahan saat mengambil ulasan.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function initialLoad() {
      try {
        const response = await fetch("/api/karyawan/ulasan", {
          method: "GET",
          cache: "no-store",
        });

        const result = await readResponse(response);

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil daftar ulasan.");
        }

        if (!isReviewArray(result.data)) {
          throw new Error("Format data ulasan tidak valid.");
        }

        if (!cancelled) {
          setReviews(result.data);
          setReplyDrafts(
            Object.fromEntries(result.data.map((review) => [review.id, review.balasan || ""])),
          );
          setModerationDrafts(
            Object.fromEntries(
              result.data.map((review) => [review.id, review.alasanModerasi || ""]),
            ),
          );
        }
      } catch (requestError: unknown) {
        if (!cancelled) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Terjadi kesalahan saat mengambil ulasan.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void initialLoad();

    return () => {
      cancelled = true;
    };
  }, []);

  async function performAction(review: EmployeeReview, action: "reply" | "hide" | "unhide") {
    if (activeActionId) {
      return;
    }

    const balasan = replyDrafts[review.id] ?? "";
    const alasan = moderationDrafts[review.id] ?? "";

    if (action === "reply" && !balasan.trim()) {
      setError("Tulis balasan terlebih dahulu.");
      return;
    }

    if (action === "reply" && balasan.trim().length > 500) {
      setError("Balasan maksimal 500 karakter.");
      return;
    }

    if (action === "hide" && !alasan.trim()) {
      setError("Tuliskan alasan moderasi sebelum menyembunyikan komentar.");
      return;
    }

    if (action === "hide" && alasan.trim().length > 300) {
      setError("Alasan moderasi maksimal 300 karakter.");
      return;
    }

    setActiveActionId(review.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/karyawan/ulasan/${review.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action,
          ...(action === "reply" ? { balasan } : {}),
          ...(action === "hide" ? { alasan } : {}),
        }),
      });

      const result = await readResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Gagal memperbarui ulasan.");
      }

      if (action === "reply") {
        setReviews((current) =>
          current.map((item) =>
            item.id === review.id
              ? {
                  ...item,
                  balasan,
                  dibalasAt: new Date().toISOString(),
                }
              : item,
          ),
        );
        setSuccess("Balasan ulasan berhasil disimpan.");
      } else if (action === "hide") {
        setReviews((current) =>
          current.map((item) =>
            item.id === review.id
              ? {
                  ...item,
                  komentarDisembunyikan: true,
                  alasanModerasi: alasan.trim(),
                  dimoderasiAt: new Date().toISOString(),
                }
              : item,
          ),
        );
        setSuccess("Teks ulasan berhasil disembunyikan.");
      } else {
        setReviews((current) =>
          current.map((item) =>
            item.id === review.id
              ? {
                  ...item,
                  komentarDisembunyikan: false,
                  alasanModerasi: "",
                  dimoderasiAt: null,
                }
              : item,
          ),
        );
        setModerationDrafts((current) => ({
          ...current,
          [review.id]: "",
        }));
        setSuccess("Teks ulasan ditampilkan kembali.");
      }
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Terjadi kesalahan saat memperbarui ulasan.",
      );
    } finally {
      setActiveActionId("");
    }
  }

  const averageRating = useMemo(() => {
    if (reviews.length === 0) {
      return 0;
    }

    return reviews.reduce((total, review) => total + review.rating, 0) / reviews.length;
  }, [reviews]);

  const distribution = useMemo(
    () =>
      [5, 4, 3, 2, 1].map((star) => ({
        star,
        count: reviews.filter((review) => review.rating === star).length,
      })),
    [reviews],
  );

  const repliedCount = reviews.filter((review) => review.balasan.trim()).length;
  const hiddenCount = reviews.filter((review) => review.komentarDisembunyikan).length;

  const filteredReviews = reviews.filter((review) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      !keyword ||
      review.namaPelanggan.toLowerCase().includes(keyword) ||
      review.komentar.toLowerCase().includes(keyword) ||
      review.namaCabang.toLowerCase().includes(keyword);

    const matchesFilter =
      filter === "all" ||
      (filter === "replied" && Boolean(review.balasan.trim())) ||
      (filter === "unreplied" && !review.balasan.trim()) ||
      (filter === "hidden" && review.komentarDisembunyikan);

    return matchesSearch && matchesFilter;
  });

  return (
    <main className="min-h-screen bg-[var(--ad-latar)] px-4 py-5 text-[var(--ad-teks)] sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="relative isolate overflow-hidden rounded-3xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)]">
          <div className="absolute inset-y-0 right-0 -z-10 w-2/3 bg-[radial-gradient(ellipse_at_top_right,rgba(201,162,63,0.17),transparent_65%)]" />

          <div className="flex flex-col gap-5 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between lg:p-9">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A23F]/30 bg-[#C9A23F]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#B28B2F] dark:text-[#E3C36E]">
                <MessageSquareText size={13} />
                Reputasi profesional
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Ulasan Saya</h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--ad-redup)] sm:text-base">
                Lihat penilaian pelanggan, tanggapi ulasan dengan profesional, dan kelola komentar
                yang melanggar standar komunitas.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadReviews(true)}
              disabled={loading || refreshing || Boolean(activeActionId)}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#C9A23F]/40 px-4 py-3 text-sm font-semibold transition hover:bg-[#C9A23F]/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
              {refreshing ? "Memuat..." : "Muat ulang"}
            </button>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-red-500/25 bg-red-500/5 p-4 text-sm"
          >
            <AlertCircle className="mt-0.5 shrink-0 text-red-500" size={18} />
            <p className="flex-1 leading-6">{error}</p>
            <button
              type="button"
              onClick={() => setError("")}
              className="text-xs font-semibold text-[var(--ad-redup)]"
            >
              Tutup
            </button>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 text-sm"
          >
            <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-600" size={18} />
            <p className="flex-1 leading-6">{success}</p>
            <button
              type="button"
              onClick={() => setSuccess("")}
              className="text-xs font-semibold text-[var(--ad-redup)]"
            >
              Tutup
            </button>
          </div>
        )}

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Rata-rata rating"
            value={averageRating.toFixed(1)}
            description="Dihitung dari seluruh rating bintang, termasuk ulasan dengan teks tersembunyi."
            icon={Star}
          />
          <StatCard
            label="Total ulasan"
            value={reviews.length.toLocaleString("id-ID")}
            description="Seluruh ulasan yang tercatat pada profil barber Anda."
            icon={MessageCircle}
          />
          <StatCard
            label="Sudah dibalas"
            value={repliedCount.toLocaleString("id-ID")}
            description={`${Math.max(0, reviews.length - repliedCount)} ulasan belum memiliki balasan.`}
            icon={ThumbsUp}
          />
          <StatCard
            label="Teks disembunyikan"
            value={hiddenCount.toLocaleString("id-ID")}
            description="Penyembunyian teks tidak mengubah rating bintang pelanggan."
            icon={ShieldCheck}
          />
        </section>

        <section className="rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-4 sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold">Distribusi rating</h2>
              <p className="mt-1 text-xs text-[var(--ad-redup)]">
                Jumlah ulasan berdasarkan bintang.
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Star size={16} className="fill-[#C9A23F] text-[#C9A23F]" />
              {averageRating.toFixed(1)} / 5
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {distribution.map(({ star, count }) => {
              const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;

              return (
                <div
                  key={star}
                  className="grid grid-cols-[42px_minmax(0,1fr)_38px] items-center gap-3"
                >
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    {star}
                    <Star size={13} className="fill-[#C9A23F] text-[#C9A23F]" />
                  </span>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--ad-latar)]">
                    <div
                      className="h-full rounded-full bg-[#C9A23F] transition-[width]"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-right text-xs text-[var(--ad-redup)]">{count}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B28B2F] dark:text-[#E3C36E]">
                Masukan pelanggan
              </p>
              <h2 className="mt-1 text-xl font-bold sm:text-2xl">Daftar ulasan</h2>
              <p className="mt-1 text-sm text-[var(--ad-redup)]">
                Balas dengan sopan dan gunakan moderasi hanya untuk komentar yang benar-benar
                melanggar standar komunitas.
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--ad-batas)] px-3.5 py-2 text-xs font-semibold text-[var(--ad-redup)]">
              <MessageSquareText size={14} />
              {filteredReviews.length} dari {reviews.length} ulasan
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
                placeholder="Cari nama pelanggan atau komentar..."
                aria-label="Cari ulasan"
                className={`${inputClass} pl-10`}
              />
            </div>

            <div className="relative">
              <Filter
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ad-redup)]"
              />
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value as ReviewFilter)}
                aria-label="Filter ulasan"
                className={`${inputClass} appearance-none pl-10`}
              >
                <option value="all">Semua ulasan</option>
                <option value="unreplied">Belum dibalas</option>
                <option value="replied">Sudah dibalas</option>
                <option value="hidden">Teks disembunyikan</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-8 text-center">
              <RefreshCw size={27} className="animate-spin text-[#C9A23F]" />
              <p className="mt-4 text-sm text-[var(--ad-redup)]">Memuat ulasan Anda...</p>
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-8 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-[var(--ad-latar)] text-[var(--ad-redup)]">
                <MessageSquareText size={25} />
              </div>
              <h3 className="mt-4 text-lg font-bold">
                {reviews.length === 0 ? "Belum ada ulasan" : "Ulasan tidak ditemukan"}
              </h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-[var(--ad-redup)]">
                {reviews.length === 0
                  ? "Ulasan akan tampil setelah pelanggan memberikan penilaian pada profil barber Anda."
                  : "Coba ubah kata kunci pencarian atau filter yang digunakan."}
              </p>

              {(search || filter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setFilter("all");
                  }}
                  className="mt-4 rounded-xl border border-[var(--ad-batas)] px-4 py-2.5 text-sm font-semibold transition hover:border-[#C9A23F]/50"
                >
                  Hapus filter
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReviews.map((review) => {
                const busy = activeActionId === review.id;

                return (
                  <article
                    key={review.id}
                    className="overflow-hidden rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] transition hover:border-[#C9A23F]/35"
                  >
                    <div className="space-y-4 p-4 sm:p-5">
                      <div className="flex items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#C9A23F]/25 bg-[#C9A23F]/10 text-sm font-bold text-[#B28B2F] dark:text-[#E3C36E]">
                          {review.namaPelanggan.trim().charAt(0).toUpperCase() || "P"}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="break-words font-bold">{review.namaPelanggan}</h3>
                            {review.komentarDisembunyikan && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                                <EyeOff size={11} />
                                Teks disembunyikan
                              </span>
                            )}
                          </div>

                          <p className="mt-1 text-xs text-[var(--ad-redup)]">
                            {review.namaCabang} · {formatDate(review.createdAt)}
                          </p>

                          <div className="mt-2">
                            <StarRating value={review.rating} />
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[var(--ad-latar)] p-4">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ad-redup)]">
                          Komentar pelanggan
                        </p>

                        {review.komentarDisembunyikan ? (
                          <p className="mt-2 text-sm italic leading-6 text-[var(--ad-redup)]">
                            Teks ulasan disembunyikan karena tidak memenuhi standar komunitas.
                          </p>
                        ) : review.komentar.trim() ? (
                          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">
                            {review.komentar}
                          </p>
                        ) : (
                          <p className="mt-2 text-sm italic text-[var(--ad-redup)]">
                            Pelanggan hanya memberikan rating bintang.
                          </p>
                        )}
                      </div>

                      {review.balasan && (
                        <div className="rounded-xl border border-[#C9A23F]/25 bg-[#C9A23F]/5 p-4">
                          <div className="flex items-center gap-2 text-xs font-bold text-[#B28B2F] dark:text-[#E3C36E]">
                            <MessageCircle size={14} />
                            Balasan Anda
                          </div>
                          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">
                            {review.balasan}
                          </p>
                          {review.dibalasAt && (
                            <p className="mt-2 text-[11px] text-[var(--ad-redup)]">
                              Diperbarui {formatDate(review.dibalasAt)}
                            </p>
                          )}
                        </div>
                      )}

                      <div className="border-t border-[var(--ad-batas)] pt-4">
                        <label
                          htmlFor={`reply-${review.id}`}
                          className="mb-2 block text-sm font-semibold"
                        >
                          {review.balasan ? "Perbarui balasan" : "Tulis balasan"}
                        </label>
                        <textarea
                          id={`reply-${review.id}`}
                          value={replyDrafts[review.id] ?? ""}
                          onChange={(event) =>
                            setReplyDrafts((current) => ({
                              ...current,
                              [review.id]: event.target.value,
                            }))
                          }
                          maxLength={500}
                          rows={3}
                          placeholder="Ucapkan terima kasih atau tanggapi masukan pelanggan dengan sopan..."
                          className={`${inputClass} resize-y`}
                        />
                        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-xs text-[var(--ad-redup)]">
                            {(replyDrafts[review.id] ?? "").length}/500 karakter
                          </p>
                          <button
                            type="button"
                            disabled={
                              busy ||
                              Boolean(activeActionId) ||
                              !(replyDrafts[review.id] ?? "").trim()
                            }
                            onClick={() => void performAction(review, "reply")}
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#C9A23F] px-4 py-2.5 text-sm font-bold text-[#18191B] transition hover:bg-[#D9B653] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Send size={15} />
                            {busy ? "Menyimpan..." : "Simpan balasan"}
                          </button>
                        </div>
                      </div>

                      {review.komentar.trim() && (
                        <div className="rounded-xl border border-[var(--ad-batas)] p-4">
                          <div className="flex items-start gap-2">
                            <ShieldCheck
                              size={17}
                              className="mt-0.5 shrink-0 text-[var(--ad-redup)]"
                            />
                            <div className="min-w-0 flex-1">
                              <h4 className="text-sm font-semibold">Moderasi teks ulasan</h4>
                              <p className="mt-1 text-xs leading-5 text-[var(--ad-redup)]">
                                Jangan sembunyikan kritik yang wajar hanya karena rating rendah.
                                Rating bintang akan tetap dihitung.
                              </p>
                            </div>
                          </div>

                          {review.komentarDisembunyikan ? (
                            <div className="mt-3 space-y-3">
                              {review.alasanModerasi && (
                                <p className="text-xs leading-5 text-[var(--ad-redup)]">
                                  <span className="font-semibold">Alasan moderasi:</span>{" "}
                                  {review.alasanModerasi}
                                </p>
                              )}

                              {review.dimoderasiAt && (
                                <p className="text-xs text-[var(--ad-redup)]">
                                  Waktu moderasi: {formatDate(review.dimoderasiAt)}
                                </p>
                              )}

                              <button
                                type="button"
                                disabled={busy || Boolean(activeActionId)}
                                onClick={() => void performAction(review, "unhide")}
                                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--ad-batas)] px-3.5 py-2.5 text-sm font-semibold transition hover:border-[#C9A23F]/50 disabled:opacity-50"
                              >
                                <Eye size={15} />
                                Tampilkan kembali
                              </button>
                            </div>
                          ) : (
                            <div className="mt-3 space-y-3">
                              <label
                                htmlFor={`reason-${review.id}`}
                                className="block text-xs font-semibold"
                              >
                                Alasan moderasi
                              </label>
                              <textarea
                                id={`reason-${review.id}`}
                                value={moderationDrafts[review.id] ?? ""}
                                onChange={(event) =>
                                  setModerationDrafts((current) => ({
                                    ...current,
                                    [review.id]: event.target.value,
                                  }))
                                }
                                maxLength={300}
                                rows={2}
                                placeholder="Contoh: mengandung penghinaan atau informasi pribadi..."
                                className={`${inputClass} resize-y`}
                              />
                              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-xs text-[var(--ad-redup)]">
                                  {(moderationDrafts[review.id] ?? "").length}
                                  /300 karakter
                                </p>
                                <button
                                  type="button"
                                  disabled={
                                    busy ||
                                    Boolean(activeActionId) ||
                                    !(moderationDrafts[review.id] ?? "").trim()
                                  }
                                  onClick={() => void performAction(review, "hide")}
                                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-amber-500/30 px-3.5 py-2.5 text-sm font-semibold text-amber-700 transition hover:bg-amber-500/10 disabled:opacity-50 dark:text-amber-300"
                                >
                                  <EyeOff size={15} />
                                  Sembunyikan teks
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
