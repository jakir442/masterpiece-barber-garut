"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  LoaderCircle,
  Music2,
  Save,
  Trash2,
  Upload,
  UserRound,
} from "lucide-react";
import Link from "next/link";

type EmployeeProfile = {
  id: string;
  nama: string;
  slug: string;
  foto: string;
  tingkat: string;
  pengalamanTahun: number;
  deskripsi: string;
  instagram: string;
  tiktok: string;
  cabang: string[];
  aktif: boolean;
};

type ApiResponse = {
  message?: string;
  data?: Partial<EmployeeProfile>;
};

type CloudinaryResponse = {
  secure_url?: string;
  error?: { message?: string };
};

const initialProfile: EmployeeProfile = {
  id: "",
  nama: "",
  slug: "",
  foto: "",
  tingkat: "Barber",
  pengalamanTahun: 0,
  deskripsi: "",
  instagram: "",
  tiktok: "",
  cabang: [],
  aktif: true,
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

function InstagramIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTokIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.55v13.67a2.9 2.9 0 0 1-2.9 2.9 2.9 2.9 0 1 1 2.9-2.9c0-.16-.01-.32-.04-.47v-3.6a6.48 6.48 0 0 0-2.86-.66 6.47 6.47 0 1 0 6.47 6.47V9.9a8.34 8.34 0 0 0 4.88 1.57V7.92a4.85 4.85 0 0 1-1.13-.13Z" />
    </svg>
  );
}

function normalizeSocialUrl(value: string, platform: "instagram" | "tiktok"): string | null {
  const trimmed = value.trim();

  if (!trimmed) return "";

  const normalized = trimmed.replace(/^@/, "");

  if (!/^https?:\/\//i.test(normalized)) {
    const username = normalized
      .replace(/^www\./i, "")
      .replace(/^instagram\.com\//i, "")
      .replace(/^tiktok\.com\/@?/i, "")
      .replace(/^@/, "")
      .split(/[/?#]/)[0];

    if (!username || /\s/.test(username)) return null;

    return platform === "instagram"
      ? `https://www.instagram.com/${username}/`
      : `https://www.tiktok.com/@${username}`;
  }

  try {
    const url = new URL(normalized);
    const hostname = url.hostname.toLowerCase();

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }

    const validHost =
      platform === "instagram"
        ? ["instagram.com", "www.instagram.com", "m.instagram.com"]
        : ["tiktok.com", "www.tiktok.com", "m.tiktok.com"];

    if (!validHost.includes(hostname)) return null;

    return url.toString();
  } catch {
    return null;
  }
}

function mergeProfile(data: Partial<EmployeeProfile>): EmployeeProfile {
  return {
    ...initialProfile,
    ...data,
    foto: data.foto ?? "",
    deskripsi: data.deskripsi ?? "",
    instagram: data.instagram ?? "",
    tiktok: data.tiktok ?? "",
    pengalamanTahun: Number(data.pengalamanTahun ?? 0),
    cabang: Array.isArray(data.cabang) ? data.cabang : [],
  };
}

export default function ProfileForm() {
  const [profile, setProfile] = useState<EmployeeProfile>(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/karyawan/profile", {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = (await response.json()) as ApiResponse;

        if (!response.ok || !result.data) {
          throw new Error(result.message || "Gagal mengambil profil.");
        }

        setProfile(mergeProfile(result.data));
      })
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name === "AbortError") return;

        setError(
          cause instanceof Error ? cause.message : "Terjadi kesalahan saat mengambil profil.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  function updateField<K extends keyof EmployeeProfile>(key: K, value: EmployeeProfile[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
    setError("");
    setSuccess("");
  }

  async function handlePhotoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    setError("");
    setSuccess("");

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Format foto harus JPG, PNG, WebP, atau AVIF.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Ukuran foto maksimal 5 MB.");
      return;
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      setError(
        "Konfigurasi Cloudinary belum lengkap. Periksa NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME dan NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET di .env.local.",
      );
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);
      formData.append("folder", "masterpiece-barber/employees");

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
        {
          method: "POST",
          body: formData,
        },
      );

      const result = (await response.json()) as CloudinaryResponse;

      if (!response.ok || !result.secure_url) {
        throw new Error(result.error?.message || "Gagal mengunggah foto ke Cloudinary.");
      }

      // Cloudinary melakukan transformasi ukuran saat gambar ditampilkan.
      const optimizedUrl = result.secure_url.replace(
        "/upload/",
        "/upload/c_fill,g_face,w_600,h_600,q_auto,f_auto/",
      );

      updateField("foto", optimizedUrl);
      setSuccess("Foto berhasil diunggah. Tekan Simpan Profil untuk menyimpan perubahan.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Terjadi kesalahan saat mengunggah foto.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (uploading) {
      setError("Tunggu sampai proses upload foto selesai.");
      return;
    }

    const instagram = normalizeSocialUrl(profile.instagram, "instagram");
    const tiktok = normalizeSocialUrl(profile.tiktok, "tiktok");

    if (instagram === null) {
      setError("Masukkan username atau tautan Instagram yang valid.");
      return;
    }

    if (tiktok === null) {
      setError("Masukkan username atau tautan TikTok yang valid.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/karyawan/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: profile.nama.trim(),
          foto: profile.foto,
          tingkat: profile.tingkat.trim(),
          pengalamanTahun: profile.pengalamanTahun,
          deskripsi: profile.deskripsi.trim(),
          instagram,
          tiktok,
        }),
      });

      const result = (await response.json()) as ApiResponse;

      if (!response.ok || !result.data) {
        throw new Error(result.message || "Gagal menyimpan profil.");
      }

      setProfile(
        mergeProfile({
          ...result.data,
          instagram: result.data.instagram ?? instagram,
          tiktok: result.data.tiktok ?? tiktok,
        }),
      );

      setSuccess("Profil berhasil disimpan.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Terjadi kesalahan saat menyimpan profil.");
    } finally {
      setSaving(false);
    }
  }

  const busy = saving || uploading;

  if (loading) {
    return (
      <main className="profile-page flex min-h-[60vh] items-center justify-center px-4">
        <div className="flex items-center gap-3 text-sm text-[var(--profile-muted)]">
          <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
          Memuat profil...
        </div>
      </main>
    );
  }

  return (
    <main className="profile-page min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/karyawan"
          className="profile-back mb-6 inline-flex items-center gap-2 text-sm transition"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Kembali ke dashboard
        </Link>

        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--profile-accent)]">
            Masterpiece Barber
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Profil Saya</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--profile-muted)]">
            Kelola informasi profesional, foto, dan media sosial yang ingin ditampilkan kepada
            pelanggan.
          </p>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-200"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-200"
          >
            <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
            {success}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <form
            onSubmit={handleSubmit}
            className="profile-surface space-y-7 rounded-2xl border p-5 sm:p-7"
          >
            <section className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold">Informasi profesional</h2>
                <p className="mt-1 text-sm text-[var(--profile-muted)]">
                  Informasi ini membantu pelanggan mengenal barber.
                </p>
              </div>

              <div>
                <label htmlFor="nama" className="mb-2 block text-sm font-medium">
                  Nama tampilan
                </label>
                <input
                  id="nama"
                  value={profile.nama}
                  onChange={(event) => updateField("nama", event.target.value)}
                  minLength={2}
                  maxLength={100}
                  required
                  autoComplete="name"
                  className="profile-input w-full rounded-xl border px-4 py-3 text-sm outline-none transition"
                  placeholder="Nama yang ditampilkan ke pelanggan"
                />
              </div>

              <div>
                <label htmlFor="tingkat" className="mb-2 block text-sm font-medium">
                  Tingkat / spesialisasi
                </label>
                <input
                  id="tingkat"
                  value={profile.tingkat}
                  onChange={(event) => updateField("tingkat", event.target.value)}
                  maxLength={100}
                  required
                  className="profile-input w-full rounded-xl border px-4 py-3 text-sm outline-none transition"
                  placeholder="Senior Barber"
                />
              </div>

              <div>
                <label htmlFor="pengalaman" className="mb-2 block text-sm font-medium">
                  Pengalaman (tahun)
                </label>
                <input
                  id="pengalaman"
                  type="number"
                  min={0}
                  max={60}
                  step={1}
                  required
                  value={profile.pengalamanTahun}
                  onChange={(event) => updateField("pengalamanTahun", Number(event.target.value))}
                  className="profile-input w-full rounded-xl border px-4 py-3 text-sm outline-none transition"
                />
              </div>

              <div>
                <label htmlFor="deskripsi" className="mb-2 block text-sm font-medium">
                  Tentang saya
                </label>
                <textarea
                  id="deskripsi"
                  value={profile.deskripsi}
                  onChange={(event) => updateField("deskripsi", event.target.value)}
                  maxLength={2000}
                  rows={5}
                  className="profile-input w-full resize-y rounded-xl border px-4 py-3 text-sm leading-6 outline-none transition"
                  placeholder="Ceritakan keahlian, gaya potongan, atau pengalaman Anda..."
                />
                <p className="mt-2 text-right text-xs text-[var(--profile-muted)]">
                  {profile.deskripsi.length}/2000 karakter
                </p>
              </div>
            </section>

            <section className="space-y-5 border-t border-[var(--profile-border)] pt-6">
              <div>
                <h2 className="text-lg font-semibold">Foto profil</h2>
                <p className="mt-1 text-sm leading-6 text-[var(--profile-muted)]">
                  Foto disimpan di Cloudinary dan ditampilkan dalam ukuran teroptimasi 600 × 600
                  piksel.
                </p>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="profile-photo-preview size-28 shrink-0 overflow-hidden rounded-2xl border">
                  {profile.foto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.foto}
                      alt={`Foto profil ${profile.nama || "barber"}`}
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="flex size-full flex-col items-center justify-center gap-2 text-[var(--profile-muted)]">
                      <UserRound className="size-9" aria-hidden="true" />
                      <span className="text-[10px]">Belum ada foto</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handlePhotoUpload}
                    disabled={busy}
                    className="sr-only"
                    aria-label="Pilih foto profil"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={busy}
                    className="profile-secondary-button inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {uploading ? (
                      <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Upload className="size-4" aria-hidden="true" />
                    )}
                    {uploading ? "Mengunggah foto..." : "Pilih foto"}
                  </button>

                  {profile.foto && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => updateField("foto", "")}
                      className="inline-flex min-h-9 items-center justify-center gap-2 rounded-xl px-3 text-sm text-red-600 transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      Hapus foto
                    </button>
                  )}

                  <p className="text-xs leading-5 text-[var(--profile-muted)]">
                    JPG, PNG, WebP, atau AVIF. Maksimal 5 MB.
                  </p>
                </div>
              </div>
            </section>

            <section className="space-y-5 border-t border-[var(--profile-border)] pt-6">
              <div>
                <h2 className="text-lg font-semibold">Media sosial</h2>
                <p className="mt-1 text-sm leading-6 text-[var(--profile-muted)]">
                  Opsional. Boleh dikosongkan jika tidak ingin menampilkan media sosial.
                </p>
              </div>

              <div>
                <label
                  htmlFor="instagram"
                  className="mb-2 flex items-center gap-2 text-sm font-medium"
                >
                  <InstagramIcon />
                  Instagram
                  <span className="text-xs font-normal text-[var(--profile-muted)]">
                    (opsional)
                  </span>
                </label>
                <input
                  id="instagram"
                  type="text"
                  value={profile.instagram}
                  onChange={(event) => updateField("instagram", event.target.value)}
                  maxLength={300}
                  autoComplete="url"
                  className="profile-input w-full rounded-xl border px-4 py-3 text-sm outline-none transition"
                  placeholder="@username atau https://instagram.com/username"
                />
                <p className="mt-2 text-xs text-[var(--profile-muted)]">
                  Masukkan username atau tautan profil Instagram.
                </p>
              </div>

              <div>
                <label
                  htmlFor="tiktok"
                  className="mb-2 flex items-center gap-2 text-sm font-medium"
                >
                  <TikTokIcon />
                  TikTok
                  <span className="text-xs font-normal text-[var(--profile-muted)]">
                    (opsional)
                  </span>
                </label>
                <input
                  id="tiktok"
                  type="text"
                  value={profile.tiktok}
                  onChange={(event) => updateField("tiktok", event.target.value)}
                  maxLength={300}
                  autoComplete="url"
                  className="profile-input w-full rounded-xl border px-4 py-3 text-sm outline-none transition"
                  placeholder="@username atau https://tiktok.com/@username"
                />
                <p className="mt-2 text-xs text-[var(--profile-muted)]">
                  Masukkan username atau tautan profil TikTok.
                </p>
              </div>
            </section>

            <div className="flex flex-col-reverse gap-3 border-t border-[var(--profile-border)] pt-5 sm:flex-row sm:justify-end">
              <Link
                href="/karyawan"
                className="profile-secondary-button inline-flex min-h-11 items-center justify-center rounded-xl border px-5 text-sm font-medium transition"
              >
                Batal
              </Link>
              <button
                type="submit"
                disabled={busy}
                className="profile-primary-button inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="size-4" aria-hidden="true" />
                )}
                {saving ? "Menyimpan..." : "Simpan Profil"}
              </button>
            </div>
          </form>

          <aside className="profile-surface h-fit rounded-2xl border p-5 sm:p-6">
            <h2 className="font-semibold">Pratinjau profil</h2>
            <p className="mt-1 text-sm text-[var(--profile-muted)]">
              Gambaran informasi profesional Anda.
            </p>

            <div className="profile-preview mt-5 overflow-hidden rounded-2xl border">
              <div className="flex aspect-[4/3] items-center justify-center">
                {profile.foto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.foto}
                    alt={`Foto profil ${profile.nama || "barber"}`}
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-[var(--profile-muted)]">
                    <UserRound className="size-14" aria-hidden="true" />
                    <span className="text-xs">Foto belum ditambahkan</span>
                  </div>
                )}
              </div>

              <div className="space-y-3 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--profile-accent)]">
                  {profile.tingkat || "Barber"}
                </p>
                <h3 className="text-xl font-semibold">{profile.nama || "Nama Anda"}</h3>
                <p className="text-sm text-[var(--profile-muted)]">
                  {profile.pengalamanTahun} tahun pengalaman
                </p>
                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-[var(--profile-muted)]">
                  {profile.deskripsi || "Deskripsi profesional Anda akan tampil di sini."}
                </p>

                {(profile.instagram || profile.tiktok) && (
                  <div className="flex flex-wrap gap-2 border-t border-[var(--profile-border)] pt-3">
                    {profile.instagram && (
                      <a
                        href={normalizeSocialUrl(profile.instagram, "instagram") || undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="profile-social-link inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition"
                      >
                        <InstagramIcon />
                        Instagram
                        <ExternalLink className="size-3" aria-hidden="true" />
                      </a>
                    )}
                    {profile.tiktok && (
                      <a
                        href={normalizeSocialUrl(profile.tiktok, "tiktok") || undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="profile-social-link inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition"
                      >
                        <TikTokIcon />
                        TikTok
                        <ExternalLink className="size-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            <p className="mt-4 text-xs leading-5 text-[var(--profile-muted)]">
              Tekan Simpan Profil untuk menyimpan URL foto dan informasi lainnya ke database.
            </p>
          </aside>
        </div>
      </div>

      <style jsx>{`
        .profile-page {
          --profile-bg: var(--ad-dasar, #f0ede6);
          --profile-surface: var(--ad-permukaan, #faf8f3);
          --profile-input: var(--ad-permukaan, #faf8f3);
          --profile-text: var(--ad-teks, #292a2b);
          --profile-muted: var(--ad-redup, #68655f);
          --profile-border: var(--ad-batas, #d8d2c6);
          --profile-accent: var(--ad-aksen, #a7832c);
          --profile-button-text: #ffffff;

          background: var(--profile-bg);
          color: var(--profile-text);
        }

        .profile-surface {
          background: var(--profile-surface);
          border-color: var(--profile-border);
        }

        .profile-input {
          background: var(--profile-input);
          color: var(--profile-text);
          border-color: var(--profile-border);
        }

        .profile-input::placeholder {
          color: var(--profile-muted);
          opacity: 0.8;
        }

        .profile-input:focus {
          border-color: var(--profile-accent);
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--profile-accent) 15%, transparent);
        }

        .profile-back {
          color: var(--profile-muted);
        }

        .profile-back:hover {
          color: var(--profile-accent);
        }

        .profile-preview,
        .profile-photo-preview {
          background: var(--profile-input);
          border-color: var(--profile-border);
        }

        .profile-preview > div:first-child {
          background: color-mix(in srgb, var(--profile-text) 5%, var(--profile-surface));
        }

        .profile-secondary-button,
        .profile-social-link {
          border-color: var(--profile-border);
          color: var(--profile-text);
        }

        .profile-secondary-button:hover,
        .profile-social-link:hover {
          background: color-mix(in srgb, var(--profile-text) 5%, var(--profile-surface));
        }

        .profile-primary-button {
          background: var(--profile-accent);
          color: var(--profile-button-text);
        }

        :global(.ad[data-theme="graphite"]) .profile-page,
        :global(.ad.graphite) .profile-page,
        :global([data-theme="graphite"]) .profile-page {
          --profile-bg: var(--ad-dasar, #18191b);
          --profile-surface: var(--ad-permukaan, #222427);
          --profile-input: var(--ad-input, #191a1c);
          --profile-text: var(--ad-teks, #f3f4f6);
          --profile-muted: var(--ad-redup, #b8bdc4);
          --profile-border: var(--ad-batas, #3a3d41);
          --profile-accent: var(--ad-aksen, #c9a23f);
          --profile-button-text: #18191b;
        }
      `}</style>
    </main>
  );
}
