"use client";

import { useState } from "react";

type Settings = {
  namaBisnis: string;
  deskripsi: string;
  whatsapp: string;
  email: string;
  alamat: string;
  jamOperasional: string;
  bookingAktif: boolean;
  minimalBookingMenit: number;
  maksimalBookingHari: number;
  instagram: string;
  facebook: string;
  tiktok: string;
  youtube: string;
};

type FieldName = keyof Settings;

const TEXT_FIELDS: {
  key: FieldName;
  label: string;
  placeholder: string;
  type?: "text" | "email" | "tel" | "url";
  multiline?: boolean;
  hint?: string;
}[] = [
  {
    key: "namaBisnis",
    label: "Nama bisnis",
    placeholder: "Masterpiece Barber",
  },
  {
    key: "deskripsi",
    label: "Deskripsi bisnis",
    placeholder: "Premium barbershop untuk penampilan terbaik",
    multiline: true,
  },
  {
    key: "whatsapp",
    label: "Nomor WhatsApp",
    placeholder: "6281234567890",
    type: "tel",
    hint: "Gunakan kode negara, misalnya 62 untuk Indonesia.",
  },
  {
    key: "email",
    label: "Email bisnis",
    placeholder: "info@example.com",
    type: "email",
  },
  {
    key: "alamat",
    label: "Alamat utama",
    placeholder: "Masukkan alamat bisnis",
    multiline: true,
  },
  {
    key: "jamOperasional",
    label: "Jam operasional",
    placeholder: "Setiap hari, 09.00–21.00 WIB",
  },
  {
    key: "instagram",
    label: "Instagram",
    placeholder: "https://instagram.com/akun",
    type: "url",
  },
  {
    key: "facebook",
    label: "Facebook",
    placeholder: "https://facebook.com/akun",
    type: "url",
  },
  {
    key: "tiktok",
    label: "TikTok",
    placeholder: "https://tiktok.com/@akun",
    type: "url",
  },
  {
    key: "youtube",
    label: "YouTube",
    placeholder: "Masukkan tautan atau nama kanal YouTube",
    type: "text",
    hint: "Masukkan nama kanal atau tautan YouTube resmi.",
  },
];

function Section({
  number,
  title,
  description,
  children,
}: {
  number: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-garis bg-white">
      <div className="flex gap-4 border-b border-garis px-5 py-5 sm:px-6">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-terang text-sm font-bold text-tinta">
          {number}
        </span>
        <div>
          <h2 className="font-bold text-tinta">{title}</h2>
          <p className="mt-1 text-sm leading-5 text-redup">{description}</p>
        </div>
      </div>
      <div className="space-y-5 p-5 sm:p-6">{children}</div>
    </section>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  multiline = false,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: "text" | "email" | "tel" | "url";
  multiline?: boolean;
  hint?: string;
}) {
  const className =
    "w-full rounded-xl border border-garis bg-white px-4 py-3 text-sm text-tinta outline-none transition placeholder:text-redup/70 focus:border-aksen focus:ring-2 focus:ring-amber-100";

  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-sm font-semibold text-tinta">{label}</span>
      {multiline ? (
        <textarea
          rows={3}
          maxLength={1000}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={`${className} resize-y leading-6`}
        />
      ) : (
        <input
          type={type}
          maxLength={type === "url" ? 300 : undefined}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={className}
        />
      )}
      {hint && <span className="mt-1.5 block text-xs text-redup">{hint}</span>}
    </label>
  );
}

function Toggle({
  checked,
  onChange,
  title,
  description,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-tinta">{title}</p>
        <p className="mt-1 text-xs leading-5 text-redup">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
          checked ? "bg-aksen" : "bg-gray-300"
        }`}
      >
        <span
          className={`absolute top-1 size-5 rounded-full bg-white shadow-sm transition-all ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsManagement({ initialSettings }: { initialSettings: Settings }) {
  const [settings, setSettings] = useState<Settings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [lastSaved, setLastSaved] = useState("");

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
    setMessage("");
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    if (!settings.namaBisnis.trim()) {
      setError("Nama bisnis wajib diisi.");
      setSaving(false);
      return;
    }

    if (
      !Number.isInteger(settings.minimalBookingMenit) ||
      settings.minimalBookingMenit < 0 ||
      settings.minimalBookingMenit > 10080
    ) {
      setError("Minimal waktu booking harus antara 0 sampai 10080 menit.");
      setSaving(false);
      return;
    }

    if (
      !Number.isInteger(settings.maksimalBookingHari) ||
      settings.maksimalBookingHari < 1 ||
      settings.maksimalBookingHari > 365
    ) {
      setError("Rentang booking harus antara 1 sampai 365 hari.");
      setSaving(false);
      return;
    }

    try {
      const response = await fetch("/api/super-admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.message || "Gagal menyimpan pengaturan sistem.");
      }

      if (result?.data) {
        setSettings(result.data as Settings);
      }

      setMessage(result?.message || "Pengaturan berhasil disimpan.");
      setLastSaved(
        new Intl.DateTimeFormat("id-ID", {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(new Date()),
      );
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Terjadi kesalahan saat menyimpan pengaturan.",
      );
    } finally {
      setSaving(false);
    }
  }

  function resetForm() {
    const confirmed = window.confirm(
      "Kembalikan formulir ke konfigurasi yang terakhir dimuat? Perubahan yang belum disimpan akan hilang.",
    );

    if (!confirmed) return;

    window.location.reload();
  }

  return (
    <main className="mx-auto min-w-0 max-w-5xl space-y-7 pb-10">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-aksen">
            Kontrol administrator
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-tinta">Pengaturan Sistem</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-redup">
            Kelola identitas bisnis, informasi kontak, dan kebijakan pemesanan Masterpiece Barber
            Garut.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start rounded-xl border border-garis bg-white px-3 py-2 sm:self-auto">
          <span
            className={`size-2 rounded-full ${
              settings.bookingAktif ? "bg-emerald-500" : "bg-gray-400"
            }`}
          />
          <span className="text-xs font-semibold text-tinta">
            Booking {settings.bookingAktif ? "aktif" : "nonaktif"}
          </span>
        </div>
      </header>

      {message && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <span className="font-bold">✓</span>
          <div>
            <p className="font-semibold">{message}</p>
            {lastSaved && (
              <p className="mt-1 text-xs text-emerald-700">Terakhir disimpan: {lastSaved}</p>
            )}
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Section
          number="01"
          title="Identitas bisnis"
          description="Nama dan informasi utama yang merepresentasikan bisnis."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            {TEXT_FIELDS.filter((field) => ["namaBisnis", "deskripsi"].includes(field.key)).map(
              (field) => (
                <div key={field.key} className={field.multiline ? "sm:col-span-2" : ""}>
                  <TextField
                    label={field.label}
                    value={settings[field.key] as string}
                    onChange={(value) => update(field.key, value as never)}
                    placeholder={field.placeholder}
                    multiline={field.multiline}
                  />
                </div>
              ),
            )}
          </div>
        </Section>

        <Section
          number="02"
          title="Kontak dan operasional"
          description="Informasi yang dapat digunakan pelanggan untuk menghubungi bisnis."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            {TEXT_FIELDS.filter((field) =>
              ["whatsapp", "email", "alamat", "jamOperasional"].includes(field.key),
            ).map((field) => (
              <div key={field.key} className={field.multiline ? "sm:col-span-2" : ""}>
                <TextField
                  label={field.label}
                  value={settings[field.key] as string}
                  onChange={(value) => update(field.key, value as never)}
                  placeholder={field.placeholder}
                  type={field.type}
                  multiline={field.multiline}
                  hint={field.hint}
                />
              </div>
            ))}
          </div>
        </Section>

        <Section
          number="03"
          title="Kebijakan booking"
          description="Atur kapan pelanggan dapat membuat pemesanan."
        >
          <div className="rounded-xl border border-garis p-4">
            <Toggle
              checked={settings.bookingAktif}
              onChange={(value) => update("bookingAktif", value)}
              title="Terima booking"
              description="Nonaktifkan untuk menghentikan penerimaan booking baru melalui sistem. Integrasi dengan halaman publik perlu membaca pengaturan ini."
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-tinta">
                Jeda minimum sebelum booking
              </span>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="10080"
                  step="1"
                  value={settings.minimalBookingMenit}
                  onChange={(event) => update("minimalBookingMenit", Number(event.target.value))}
                  className="w-full rounded-xl border border-garis px-4 py-3 pr-20 text-sm text-tinta outline-none focus:border-aksen"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-redup">
                  menit
                </span>
              </div>
              <span className="mt-1.5 block text-xs text-redup">
                Contoh: 60 menit berarti booking harus dibuat setidaknya satu jam sebelum jadwal.
              </span>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-tinta">
                Maksimal pemesanan ke depan
              </span>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="365"
                  step="1"
                  value={settings.maksimalBookingHari}
                  onChange={(event) => update("maksimalBookingHari", Number(event.target.value))}
                  className="w-full rounded-xl border border-garis px-4 py-3 pr-20 text-sm text-tinta outline-none focus:border-aksen"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-redup">
                  hari
                </span>
              </div>
              <span className="mt-1.5 block text-xs text-redup">
                Batas seberapa jauh pelanggan dapat memilih tanggal booking.
              </span>
            </label>
          </div>
        </Section>

        <Section
          number="04"
          title="Media sosial"
          description="Tautan akun resmi untuk membantu pelanggan menemukan bisnis."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            {TEXT_FIELDS.filter((field) =>
              ["instagram", "facebook", "tiktok", "youtube"].includes(field.key),
            ).map((field) => (
              <TextField
                key={field.key}
                label={field.label}
                value={settings[field.key] as string}
                onChange={(value) => update(field.key, value as never)}
                placeholder={field.placeholder}
                type={field.type}
              />
            ))}
          </div>
        </Section>

        <div className="sticky bottom-3 z-10 flex flex-col justify-between gap-3 rounded-2xl border border-garis bg-white/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:px-5">
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-tinta">Pengaturan bisnis</p>
            <p className="mt-1 text-xs text-redup">Perubahan berlaku setelah berhasil disimpan.</p>
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
              className="rounded-xl border border-garis px-5 py-3 text-sm font-semibold text-tinta transition hover:bg-terang disabled:opacity-50"
            >
              Muat Ulang
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--sa-aksen)] px-6 py-3 text-sm font-semibold text-[var(--sa-di-aksen)] transition hover:bg-[var(--sa-aksen2)] hover:text-[var(--sa-di-aksen)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <span>✓</span>
                  Simpan Pengaturan
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </main>
  );
}
