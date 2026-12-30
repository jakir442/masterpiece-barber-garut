"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, MessageSquareText, Send, Star } from "lucide-react";

type BarberRatingFormProps = {
  barberName: string;
  barberSlug: string;
};

type RatingApiResponse = {
  message?: string;
  data?: {
    id: string;
    rating: number;
    komentar: string;
    namaPelanggan: string;
    namaBarber: string;
    createdAt: string;
  };
};

export default function BarberRatingForm({ barberName, barberSlug }: BarberRatingFormProps) {
  const router = useRouter();

  const [namaPelanggan, setNamaPelanggan] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [komentar, setKomentar] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setMessage("");
    setMessageType("");

    const trimmedName = namaPelanggan.trim();
    const trimmedComment = komentar.trim();

    if (!barberSlug.trim()) {
      setMessage("Profil barber tidak valid. Silakan muat ulang halaman.");
      setMessageType("error");
      return;
    }

    if (!trimmedName) {
      setMessage("Nama wajib diisi.");
      setMessageType("error");
      return;
    }

    if (trimmedName.length > 100) {
      setMessage("Nama maksimal 100 karakter.");
      setMessageType("error");
      return;
    }

    if (rating < 1 || rating > 5) {
      setMessage("Silakan pilih rating dari 1 sampai 5 bintang.");
      setMessageType("error");
      return;
    }

    if (trimmedComment.length > 500) {
      setMessage("Komentar maksimal 500 karakter.");
      setMessageType("error");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/ratings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          barberSlug,
          namaPelanggan: trimmedName,
          rating,
          komentar: trimmedComment,
        }),
      });

      const result = (await response.json()) as RatingApiResponse;

      if (!response.ok) {
        setMessage(result.message || "Rating gagal dikirim. Silakan coba kembali.");
        setMessageType("error");
        return;
      }

      setMessage(
        result.message || "Terima kasih! Rating berhasil dikirim dan halaman sedang diperbarui.",
      );
      setMessageType("success");

      setNamaPelanggan("");
      setRating(0);
      setHoverRating(0);
      setKomentar("");

      // Meminta Server Component mengambil data rating terbaru.
      router.refresh();
    } catch {
      setMessage("Tidak dapat terhubung ke server. Periksa koneksi internet dan coba kembali.");
      setMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="beri-rating"
      className="rounded-3xl border border-[#C9A23F]/25 bg-gradient-to-br from-[#242528] to-[#1C1D20] p-5 shadow-xl shadow-black/10 sm:p-7 lg:p-8"
    >
      <div className="flex items-start gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-[#C9A23F]/25 bg-[#C9A23F]/10 text-[#E2C56D]">
          <MessageSquareText size={23} />
        </div>

        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A23F]">
            Bagikan Penilaian
          </p>

          <h3 className="mt-2 text-xl font-bold sm:text-2xl">Beri Rating untuk {barberName}</h3>

          <p className="mt-2 text-sm leading-6 text-[#B8BDC4]">
            Bagikan pendapatmu tentang barber ini. Siapa pun boleh memberikan rating, tanpa perlu
            melakukan booking terlebih dahulu.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <div>
          <label htmlFor="rating-nama" className="mb-2 block text-sm font-semibold">
            Nama <span className="text-[#E2C56D]">*</span>
          </label>

          <input
            id="rating-nama"
            name="namaPelanggan"
            type="text"
            autoComplete="name"
            maxLength={100}
            required
            value={namaPelanggan}
            onChange={(event) => setNamaPelanggan(event.target.value)}
            placeholder="Masukkan nama kamu"
            className="w-full rounded-xl border border-white/10 bg-[#18191B] px-4 py-3.5 text-sm text-[#F3F4F6] outline-none transition placeholder:text-[#73777D] focus:border-[#C9A23F]/70 focus:ring-2 focus:ring-[#C9A23F]/10"
          />
        </div>

        <fieldset>
          <legend className="mb-3 block text-sm font-semibold">
            Penilaian Kamu <span className="text-[#E2C56D]">*</span>
          </legend>

          <div className="flex flex-wrap items-center gap-2">
            {Array.from({ length: 5 }, (_, index) => {
              const starValue = index + 1;
              const activeRating = hoverRating || rating;
              const isActive = starValue <= activeRating;

              return (
                <button
                  key={starValue}
                  type="button"
                  aria-label={`${starValue} dari 5 bintang`}
                  aria-pressed={rating === starValue}
                  onClick={() => setRating(starValue)}
                  onMouseEnter={() => setHoverRating(starValue)}
                  onMouseLeave={() => setHoverRating(0)}
                  onFocus={() => setHoverRating(starValue)}
                  onBlur={() => setHoverRating(0)}
                  className="flex size-12 items-center justify-center rounded-xl border border-white/10 bg-[#18191B] transition hover:border-[#C9A23F]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A23F]"
                >
                  <Star
                    size={25}
                    strokeWidth={1.8}
                    className={
                      isActive ? "fill-[#C9A23F] text-[#C9A23F]" : "fill-transparent text-[#777B80]"
                    }
                  />
                </button>
              );
            })}

            <span className="ml-1 text-sm font-semibold text-[#E2C56D]">
              {rating === 0
                ? "Pilih bintang"
                : ["", "Kurang", "Cukup", "Baik", "Sangat Baik", "Istimewa"][rating]}
            </span>
          </div>
        </fieldset>

        <div>
          <label htmlFor="rating-komentar" className="mb-2 block text-sm font-semibold">
            Komentar <span className="font-normal text-[#92969B]">(opsional)</span>
          </label>

          <textarea
            id="rating-komentar"
            name="komentar"
            rows={4}
            maxLength={500}
            value={komentar}
            onChange={(event) => setKomentar(event.target.value)}
            placeholder="Tulis pendapat atau saran kamu..."
            className="w-full resize-y rounded-xl border border-white/10 bg-[#18191B] px-4 py-3.5 text-sm leading-6 text-[#F3F4F6] outline-none transition placeholder:text-[#73777D] focus:border-[#C9A23F]/70 focus:ring-2 focus:ring-[#C9A23F]/10"
          />

          <p className="mt-1.5 text-right text-xs text-[#92969B]">{komentar.length}/500 karakter</p>
        </div>

        {message && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl border px-4 py-3 text-sm leading-6 ${
              messageType === "success"
                ? "border-emerald-500/25 bg-emerald-500/[0.08] text-emerald-300"
                : "border-red-400/25 bg-red-400/[0.08] text-red-300"
            }`}
          >
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#C9A23F] px-6 py-3.5 text-sm font-bold text-[#18191B] transition hover:bg-[#E2C56D] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Mengirim Rating...
            </>
          ) : (
            <>
              <Send size={16} />
              Kirim Rating
            </>
          )}
        </button>

        <p className="text-xs leading-5 text-[#92969B]">
          Berikan penilaian yang sopan dan sesuai dengan pendapatmu. Nama yang kamu masukkan akan
          ditampilkan bersama ulasan.
        </p>
      </form>
    </section>
  );
}
