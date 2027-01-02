import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ExternalLink,
  MapPin,
  Scissors,
  Star,
  EyeOff,
} from "lucide-react";
import { FaInstagram, FaTiktok } from "react-icons/fa";
import type { IconType } from "react-icons";
import { getPublicBarberDetail } from "@/lib/public-barber-detail";
import BarberRatingForm from "@/components/public/barber-rating-form";

interface BarberPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    page?: string | string[];
    from?: string | string[];
  }>;
}

type SocialPlatform = "instagram" | "tiktok";

interface SocialLink {
  platform: SocialPlatform;
  label: string;
  value: string;
  icon: IconType;
}

function getSocialUrl(platform: SocialPlatform, value: string): string {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return "";
  }

  if (/^https?:\/\//i.test(trimmedValue)) {
    return trimmedValue;
  }

  const username = trimmedValue.replace(/^@/, "");

  if (platform === "instagram") {
    return `https://www.instagram.com/${username}/`;
  }

  return `https://www.tiktok.com/@${username}`;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function RatingStars({ rating, size = 18 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`Rating ${rating.toFixed(1)} dari 5`}>
      {Array.from({ length: 5 }, (_, index) => {
        const filled = index < Math.round(rating);

        return (
          <Star
            key={index}
            size={size}
            strokeWidth={1.8}
            className={filled ? "fill-[#C9A23F] text-[#C9A23F]" : "fill-transparent text-[#777B80]"}
          />
        );
      })}
    </div>
  );
}

function BarberDetailFallback() {
  return (
    <main className="min-h-screen bg-[#18191B] text-[#F3F4F6]">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-5 sm:px-8 lg:px-10">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#C9A23F]/60 bg-[#C9A23F]/10 text-[#C9A23F]">
            <Scissors size={21} />
          </div>

          <div>
            <p className="text-sm font-bold tracking-[0.16em]">MASTERPIECE</p>
            <p className="mt-0.5 text-[10px] tracking-[0.28em] text-[#B8BDC4]">BARBER GARUT</p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl animate-pulse px-5 py-12 sm:px-8 lg:px-10">
        <div className="grid gap-9 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="aspect-[4/5] max-h-[560px] rounded-3xl bg-white/[0.06]" />

          <div className="space-y-5 py-4">
            <div className="h-4 w-32 rounded bg-white/10" />
            <div className="h-12 max-w-md rounded bg-white/10" />
            <div className="h-5 w-40 rounded bg-white/10" />
            <div className="h-20 rounded-2xl bg-white/[0.06]" />
            <div className="h-28 rounded-2xl bg-white/[0.06]" />
          </div>
        </div>

        <p className="mt-8 text-center text-sm text-[#B8BDC4]">Memuat profil barber...</p>
      </div>
    </main>
  );
}

export default function BarberDetailPage({ params, searchParams }: BarberPageProps) {
  return (
    <Suspense fallback={<BarberDetailFallback />}>
      <BarberDetailContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function BarberDetailContent({ params, searchParams }: BarberPageProps) {
  await connection();

  const [{ slug }, query] = await Promise.all([params, searchParams]);

  const rawPage = Array.isArray(query.page) ? query.page[0] : query.page;

  const parsedPage = rawPage && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;

  const barber = await getPublicBarberDetail(
    slug,
    Number.isSafeInteger(parsedPage) ? parsedPage : 1,
  );

  const rawFrom = Array.isArray(query.from) ? query.from[0] : query.from;

  // Pastikan cabang asal benar-benar termasuk cabang barber ini.
  const returnBranchSlug =
    rawFrom && barber.branches.some((branch) => branch.slug === rawFrom)
      ? rawFrom
      : barber.branches[0]?.slug;

  // Pertahankan cabang asal saat berpindah halaman ulasan.
  const getReviewPageHref = (pageNumber: number) => {
    const search = new URLSearchParams({
      page: String(pageNumber),
    });

    if (returnBranchSlug) {
      search.set("from", returnBranchSlug);
    }

    return `/barber/${barber.slug}?${search.toString()}`;
  };

  const returnHref = returnBranchSlug ? `/cabang/${returnBranchSlug}` : "/";

  const socialLinks: SocialLink[] = [
    {
      platform: "instagram",
      label: "Instagram",
      value: barber.mediaSosial.instagram,
      icon: FaInstagram,
    },
    {
      platform: "tiktok",
      label: "TikTok",
      value: barber.mediaSosial.tiktok,
      icon: FaTiktok,
    },
  ];

  const visibleSocialLinks = socialLinks.filter((item) => item.value.trim() !== "");

  const averageRatingText = barber.averageRating.toFixed(1);

  return (
    <main className="min-h-screen overflow-hidden bg-[#18191B] text-[#F3F4F6]">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#18191B]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
          <Link href={returnHref} className="group flex min-w-0 items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#C9A23F]/60 bg-[#C9A23F]/10 text-[#C9A23F]">
              <Scissors size={21} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-[0.16em] sm:text-base">
                MASTERPIECE
              </p>
              <p className="mt-0.5 text-[10px] tracking-[0.28em] text-[#B8BDC4] sm:text-xs">
                BARBER GARUT
              </p>
            </div>
          </Link>

          <Link
            href={returnHref}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-xs font-semibold text-[#D5D7DA] transition hover:border-[#C9A23F]/70 hover:text-[#C9A23F] sm:text-sm"
          >
            <ArrowLeft size={15} />
            <span>{returnBranchSlug ? "Kembali ke Cabang" : "Kembali"}</span>
          </Link>
        </div>
      </header>

      {/* Hero profil */}
      <section className="relative border-b border-white/10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,162,63,0.13),transparent_45%)]" />

        <div className="relative mx-auto grid max-w-7xl gap-9 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-16 lg:px-10 lg:py-20">
          <div className="mx-auto w-full max-w-md">
            <div className="relative mx-auto aspect-[4/5] max-h-[560px] overflow-hidden rounded-3xl border border-white/10 bg-[#252629]">
              {barber.foto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={barber.foto}
                  alt={`Foto ${barber.nama}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#34363A] to-[#202124]">
                  <span className="text-7xl font-bold tracking-wider text-[#C9A23F]">
                    {getInitials(barber.nama)}
                  </span>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-6 pt-20">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#E2C56D]">
                  Masterpiece Barber
                </p>
                <p className="mt-2 text-sm text-white/80">Profesional · Detail · Berkualitas</p>
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C9A23F] sm:text-sm">
              <span className="h-px w-8 bg-[#C9A23F]" />
              Profil Barber
            </p>

            <h1 className="break-words text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              {barber.nama}
            </h1>

            <p className="mt-4 text-base font-medium text-[#B8BDC4] sm:text-lg">{barber.tingkat}</p>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <div className="flex items-center gap-2">
                <RatingStars rating={barber.averageRating} size={20} />
                <span className="text-lg font-bold text-[#F3F4F6]">{averageRatingText}</span>
              </div>

              <span className="text-sm text-[#B8BDC4]">
                {barber.totalRatings.toLocaleString("id-ID")} ulasan
              </span>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:p-5">
                <p className="text-xs text-[#B8BDC4] sm:text-sm">Pengalaman</p>
                <p className="mt-2 text-2xl font-bold text-[#C9A23F]">
                  {barber.pengalamanTahun}{" "}
                  <span className="text-sm font-medium text-[#F3F4F6]">tahun</span>
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:p-5">
                <p className="text-xs text-[#B8BDC4] sm:text-sm">Total Rating</p>
                <p className="mt-2 text-2xl font-bold text-[#C9A23F]">
                  {barber.totalRatings.toLocaleString("id-ID")}
                </p>
              </div>
            </div>

            {/* Deskripsi */}
            <div className="mt-8">
              <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-[#B8BDC4]">
                Tentang Barber
              </h2>

              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#D0D2D5] sm:text-base">
                {barber.deskripsi ||
                  `${barber.nama} merupakan bagian dari tim Masterpiece Barber Garut yang berkomitmen memberikan pelayanan terbaik kepada pelanggan.`}
              </p>
            </div>

            {/* Instagram dan TikTok */}
            {visibleSocialLinks.length > 0 && (
              <div className="mt-8">
                <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.15em] text-[#B8BDC4]">
                  Media Sosial
                </h2>

                <div className="flex flex-wrap gap-2.5">
                  {visibleSocialLinks.map((social) => {
                    const Icon = social.icon;
                    const href = getSocialUrl(social.platform, social.value);

                    return (
                      <a
                        key={social.platform}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm text-[#F3F4F6] transition hover:border-[#C9A23F]/70 hover:bg-[#C9A23F]/10 hover:text-[#E2C56D]"
                      >
                        <Icon size={17} />
                        {social.label}
                        <ExternalLink size={12} className="opacity-60" />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Arahkan pelanggan memilih layanan sebelum booking */}
            {returnBranchSlug && (
              <div className="mt-8 rounded-2xl border border-[#C9A23F]/25 bg-[#C9A23F]/[0.06] p-5">
                <div className="flex items-start gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#C9A23F]/10 text-[#C9A23F]">
                    <Scissors size={21} />
                  </div>

                  <div className="min-w-0">
                    <h2 className="font-bold text-[#F3F4F6]">
                      Ingin potong rambut bersama {barber.nama}?
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-[#B8BDC4]">
                      Pilih model rambut atau layanan yang kamu inginkan melalui halaman cabang,
                      lalu lanjutkan proses booking.
                    </p>
                  </div>
                </div>

                <Link
                  href={`/cabang/${returnBranchSlug}#layanan`}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C9A23F] px-6 py-3.5 text-sm font-bold text-[#18191B] transition hover:bg-[#E2C56D] sm:w-auto"
                >
                  <Scissors size={17} />
                  Pilih Model Rambut & Layanan
                  <ArrowRight size={16} />
                </Link>
              </div>
            )}

            {/* Tombol menuju form rating */}
            <a
              href="#beri-rating"
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-6 py-3.5 text-sm font-bold text-[#F3F4F6] transition hover:border-[#C9A23F]/70 hover:text-[#E2C56D]"
            >
              <Star size={17} />
              Beri Rating
            </a>
          </div>
        </div>
      </section>

      {/* Ringkasan rating */}
      <section className="border-y border-white/10 bg-[#202124]">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16 lg:px-10 lg:py-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A23F]">
              Penilaian Pelanggan
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Rating Barber</h2>

            <div className="mt-7 flex items-end gap-4">
              <span className="text-6xl font-bold tracking-tight">{averageRatingText}</span>
              <div className="pb-2">
                <RatingStars rating={barber.averageRating} size={21} />
                <p className="mt-2 text-sm text-[#B8BDC4]">dari 5 bintang</p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-6 text-[#B8BDC4]">
              Berdasarkan {barber.totalRatings.toLocaleString("id-ID")} penilaian pelanggan untuk
              barber ini.
            </p>
          </div>

          <div className="flex flex-col justify-center gap-4">
            {barber.ratingDistribution.map((item) => (
              <div
                key={item.star}
                className="grid grid-cols-[48px_minmax(0,1fr)_48px] items-center gap-3"
              >
                <div className="flex items-center gap-1.5 text-sm">
                  <span>{item.star}</span>
                  <Star size={13} className="fill-[#C9A23F] text-[#C9A23F]" />
                </div>

                <div
                  className="h-2.5 overflow-hidden rounded-full bg-white/10"
                  role="progressbar"
                  aria-label={`Rating ${item.star} bintang`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={item.percentage}
                >
                  <div
                    className="h-full rounded-full bg-[#C9A23F] transition-[width]"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>

                <span className="text-right text-xs tabular-nums text-[#B8BDC4]">
                  {item.total.toLocaleString("id-ID")}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ulasan pelanggan */}
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A23F]">
              Pengalaman Pelanggan
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Rating dan Ulasan</h2>
            <p className="mt-2 text-sm text-[#B8BDC4]">Lihat penilaian dan komentar pelanggan.</p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-[#B8BDC4]">
            <Star size={15} className="fill-[#C9A23F] text-[#C9A23F]" />
            {barber.totalRatings.toLocaleString("id-ID")} penilaian
          </div>
        </div>

        {barber.reviews.length > 0 ? (
          <>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {barber.reviews.map((review) => (
                <article
                  key={review.id}
                  className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#C9A23F]/30 bg-[#C9A23F]/10 text-sm font-bold text-[#E2C56D]">
                        {getInitials(review.namaPelanggan)}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold">{review.namaPelanggan}</h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-[#92969B]">
                          <CalendarDays size={12} />
                          {formatDate(review.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 rounded-lg bg-[#C9A23F]/10 px-2.5 py-1.5 text-sm font-bold text-[#E2C56D]">
                      {review.rating.toFixed(1)}
                    </div>
                  </div>

                  <div className="mt-4">
                    <RatingStars rating={review.rating} size={16} />
                  </div>

                  {review.komentarDisembunyikan ? (
                    <div className="mt-4 flex-1 rounded-xl border border-white/10 bg-white/[0.035] p-4">
                      <div className="flex items-start gap-2.5">
                        <EyeOff
                          size={17}
                          className="mt-0.5 shrink-0 text-[#B8BDC4]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#D0D2D5]">
                            Teks ulasan disembunyikan
                          </p>
                          <p className="mt-1.5 text-sm leading-6 text-[#92969B]">
                            Teks ulasan disembunyikan karena tidak memenuhi standar komunitas.
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-4 flex-1 whitespace-pre-line break-words text-sm leading-7 text-[#D0D2D5]">
                      {review.komentar.trim() || "Pelanggan memberikan rating tanpa komentar."}
                    </p>
                  )}
                </article>
              ))}
            </div>

            {/* Pagination ulasan */}
            {barber.totalPages > 1 && (
              <nav
                className="mt-10 flex flex-wrap items-center justify-center gap-2"
                aria-label="Navigasi halaman ulasan"
              >
                {barber.currentPage > 1 ? (
                  <Link
                    href={getReviewPageHref(barber.currentPage - 1)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm transition hover:border-[#C9A23F]/60 hover:text-[#E2C56D]"
                  >
                    <ArrowLeft size={15} />
                    Sebelumnya
                  </Link>
                ) : (
                  <span className="inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-white/5 px-4 py-2.5 text-sm text-[#66696D]">
                    <ArrowLeft size={15} />
                    Sebelumnya
                  </span>
                )}

                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {Array.from({ length: barber.totalPages }, (_, index) => index + 1).map(
                    (pageNumber) => (
                      <Link
                        key={pageNumber}
                        href={getReviewPageHref(pageNumber)}
                        aria-label={`Halaman ${pageNumber}`}
                        aria-current={pageNumber === barber.currentPage ? "page" : undefined}
                        className={`flex size-10 items-center justify-center rounded-full text-sm font-semibold transition ${
                          pageNumber === barber.currentPage
                            ? "bg-[#C9A23F] text-[#18191B]"
                            : "border border-white/10 text-[#B8BDC4] hover:border-[#C9A23F]/60 hover:text-[#E2C56D]"
                        }`}
                      >
                        {pageNumber}
                      </Link>
                    ),
                  )}
                </div>

                {barber.currentPage < barber.totalPages ? (
                  <Link
                    href={getReviewPageHref(barber.currentPage + 1)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm transition hover:border-[#C9A23F]/60 hover:text-[#E2C56D]"
                  >
                    Berikutnya
                    <ArrowRight size={15} />
                  </Link>
                ) : (
                  <span className="inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-white/5 px-4 py-2.5 text-sm text-[#66696D]">
                    Berikutnya
                    <ArrowRight size={15} />
                  </span>
                )}
              </nav>
            )}

            <p className="mt-4 text-center text-xs text-[#92969B]">
              Halaman {barber.currentPage} dari {barber.totalPages} · Maksimal 4 ulasan per halaman
            </p>
          </>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-white/15 px-5 py-14 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#C9A23F]/10 text-[#C9A23F]">
              <Star size={25} />
            </div>

            <h3 className="mt-4 text-lg font-bold">Belum Ada Ulasan</h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#B8BDC4]">
              Belum ada pelanggan yang memberikan rating kepada barber ini. Kamu bisa mengirim
              penilaian menggunakan kode booking dan nomor WhatsApp yang terdaftar setelah booking
              selesai.
            </p>
          </div>
        )}
      </section>

      {/* Form rating */}
      <section
        id="beri-rating"
        className="mx-auto max-w-7xl scroll-mt-8 px-5 pt-12 sm:px-8 sm:pt-16 lg:px-10"
      >
        <BarberRatingForm barberName={barber.nama} barberSlug={barber.slug} />
      </section>

      {/* Cabang tempat barber bertugas */}
      {barber.branches.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A23F]">
              Lokasi Bertugas
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Cabang Masterpiece</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {barber.branches.map((branch) => (
              <Link
                key={branch.id}
                href={`/cabang/${branch.slug}`}
                className="group rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition hover:border-[#C9A23F]/50 hover:bg-white/[0.045]"
              >
                <div className="flex items-start gap-4">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#C9A23F]/10 text-[#C9A23F]">
                    <MapPin size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold transition group-hover:text-[#E2C56D]">
                      {branch.nama}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#B8BDC4]">
                      {branch.alamat || "Alamat belum tersedia."}
                    </p>
                  </div>

                  <ArrowRight
                    size={18}
                    className="mt-1 shrink-0 text-[#777B80] transition group-hover:translate-x-1 group-hover:text-[#C9A23F]"
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#141517]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-center sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:text-left lg:px-10">
          <Link
            href={returnHref}
            className="text-sm font-bold tracking-[0.12em] transition hover:text-[#E2C56D]"
          >
            MASTERPIECE BARBER GARUT
          </Link>

          <p className="text-xs text-[#92969B]">Profesional dalam gaya, detail dalam pelayanan.</p>
        </div>
      </footer>
    </main>
  );
}
