"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Copy,
  LoaderCircle,
  MapPin,
  Phone,
  Save,
  XCircle,
} from "lucide-react";

type DaySchedule = {
  day: string;
  open: boolean;
  openingTime: string;
  closingTime: string;
};

type BranchSettings = {
  nama: string;
  slug: string;
  alamat: string;
  jamOperasional: string;
  whatsapp: string;
};

type BranchSettingsFormProps = {
  initialData: BranchSettings;
};

const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"] as const;

const DEFAULT_OPENING_TIME = "09:00";
const DEFAULT_CLOSING_TIME = "21:00";

function createDefaultSchedule(): DaySchedule[] {
  return DAYS.map((day) => ({
    day,
    open: true,
    openingTime: DEFAULT_OPENING_TIME,
    closingTime: DEFAULT_CLOSING_TIME,
  }));
}

function parseSchedule(value: string): DaySchedule[] {
  const defaultSchedule = createDefaultSchedule();

  if (!value.trim()) {
    return defaultSchedule;
  }

  const normalizedValue = value.trim();

  // Mendukung format jadwal mingguan yang disimpan oleh form ini.
  if (normalizedValue.includes(":") && normalizedValue.includes(";")) {
    const entries = normalizedValue.split(";");

    const parsedSchedule = defaultSchedule.map((item) => {
      const entry = entries.find((part) =>
        part.trim().toLowerCase().startsWith(`${item.day.toLowerCase()}:`),
      );

      if (!entry) {
        return item;
      }

      const scheduleValue = entry
        .trim()
        .slice(item.day.length + 1)
        .trim();

      if (scheduleValue.toLowerCase() === "tutup") {
        return {
          ...item,
          open: false,
        };
      }

      const match = scheduleValue.match(/^(\d{2}:\d{2})-(\d{2}:\d{2})$/);

      if (!match) {
        return item;
      }

      return {
        ...item,
        open: true,
        openingTime: match[1],
        closingTime: match[2],
      };
    });

    return parsedSchedule;
  }

  // Kompatibilitas dengan format lama, misalnya:
  // "Setiap hari, 09.00–21.00 WIB".
  const timeMatch = normalizedValue.match(
    /(\d{1,2})[.:](\d{2})\s*(?:–|-|sampai|hingga)\s*(\d{1,2})[.:](\d{2})/i,
  );

  if (timeMatch) {
    const openingTime = `${timeMatch[1].padStart(2, "0")}:${timeMatch[2]}`;
    const closingTime = `${timeMatch[3].padStart(2, "0")}:${timeMatch[4]}`;

    return defaultSchedule.map((item) => ({
      ...item,
      openingTime,
      closingTime,
    }));
  }

  // Jika data lama tidak bisa dikenali, gunakan jadwal default.
  return defaultSchedule;
}

function serializeSchedule(schedule: DaySchedule[]): string {
  return schedule
    .map((item) => {
      if (!item.open) {
        return `${item.day}:Tutup`;
      }

      return `${item.day}:${item.openingTime}-${item.closingTime}`;
    })
    .join(";");
}

function validateSchedule(schedule: DaySchedule[]): string | null {
  const openDays = schedule.filter((item) => item.open);

  if (openDays.length === 0) {
    return "Minimal satu hari harus memiliki jadwal buka.";
  }

  for (const item of openDays) {
    if (!item.openingTime || !item.closingTime) {
      return `Lengkapi jam buka dan jam tutup untuk hari ${item.day}.`;
    }

    if (item.openingTime >= item.closingTime) {
      return `Jam tutup hari ${item.day} harus lebih lambat daripada jam buka.`;
    }
  }

  return null;
}

export default function BranchSettingsForm({ initialData }: BranchSettingsFormProps) {
  const [form, setForm] = useState<BranchSettings>(initialData);
  const [schedule, setSchedule] = useState<DaySchedule[]>(() =>
    parseSchedule(initialData.jamOperasional),
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function updateField(field: "alamat" | "whatsapp", value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateSchedule(
    day: string,
    field: "open" | "openingTime" | "closingTime",
    value: boolean | string,
  ) {
    setSchedule((current) =>
      current.map((item) =>
        item.day === day
          ? {
              ...item,
              [field]: value,
            }
          : item,
      ),
    );

    setMessage("");
    setError("");
  }

  function copyScheduleToAllDays() {
    const source = schedule.find((item) => item.open);

    if (!source) {
      setError("Aktifkan minimal satu hari sebelum menyalin jadwal.");
      setMessage("");
      return;
    }

    setSchedule((current) =>
      current.map((item) =>
        item.open
          ? {
              ...item,
              openingTime: source.openingTime,
              closingTime: source.closingTime,
            }
          : item,
      ),
    );

    setError("");
    setMessage("Jam buka dan tutup berhasil disamakan untuk semua hari yang aktif.");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    const scheduleError = validateSchedule(schedule);

    if (scheduleError) {
      setError(scheduleError);
      setSaving(false);
      return;
    }

    const jamOperasional = serializeSchedule(schedule);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          alamat: form.alamat,
          jamOperasional,
          whatsapp: form.whatsapp,
        }),
      });

      const result = (await response.json()) as {
        message?: string;
        data?: BranchSettings;
      };

      if (!response.ok || !result.data) {
        setError(result.message || "Pengaturan gagal disimpan.");
        return;
      }

      setForm(result.data);
      setSchedule(parseSchedule(result.data.jamOperasional));
      setMessage(result.message || "Pengaturan berhasil disimpan.");
    } catch {
      setError("Tidak dapat menghubungi server. Periksa koneksi lalu coba kembali.");
    } finally {
      setSaving(false);
    }
  }

  const inputClassName =
    "mt-2 w-full rounded-xl border border-[var(--ad-batas)] bg-[var(--ad-latar)] px-4 py-3 text-sm text-[var(--ad-teks)] outline-none transition placeholder:text-[var(--ad-redup)] focus:border-[var(--ad-aksen)]";

  const openDayCount = schedule.filter((item) => item.open).length;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 sm:p-7">
        <div className="mb-6 flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--ad-aksen)]/10 text-[var(--ad-aksen)]">
            <MapPin size={21} />
          </div>

          <div>
            <h2 className="font-bold">Informasi cabang</h2>
            <p className="mt-1 text-sm leading-6 text-[var(--ad-halus)]">
              Informasi ini digunakan pada halaman publik cabang.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium">Nama cabang</label>
            <input
              value={form.nama}
              readOnly
              className={`${inputClassName} cursor-not-allowed opacity-70`}
            />
            <p className="mt-1.5 text-xs text-[var(--ad-redup)]">
              Nama cabang dikelola oleh superadmin.
            </p>
          </div>

          <div>
            <label className="text-sm font-medium">Slug cabang</label>
            <input
              value={form.slug}
              readOnly
              className={`${inputClassName} cursor-not-allowed opacity-70`}
            />
            <p className="mt-1.5 text-xs text-[var(--ad-redup)]">
              Slug digunakan sebagai alamat halaman cabang.
            </p>
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="alamat" className="text-sm font-medium">
            Alamat lengkap
          </label>
          <textarea
            id="alamat"
            required
            maxLength={500}
            rows={3}
            value={form.alamat}
            onChange={(event) => updateField("alamat", event.target.value)}
            placeholder="Masukkan alamat lengkap cabang"
            className={inputClassName}
          />
          <p className="mt-1.5 text-xs text-[var(--ad-redup)]">Maksimal 500 karakter.</p>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 sm:p-7">
        <div className="mb-5 flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--ad-aksen)]/10 text-[var(--ad-aksen)]">
            <Clock3 size={21} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="font-bold">Jam operasional</h2>
            <p className="mt-1 text-sm leading-6 text-[var(--ad-halus)]">
              Atur jam buka dan tutup setiap hari. Hilangkan centang jika cabang tutup seharian.
            </p>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="rounded-lg bg-[var(--ad-latar)] px-3 py-2 text-sm">
            <span className="font-semibold text-[var(--ad-teks)]">{openDayCount} dari 7 hari</span>
            <span className="ml-1 text-[var(--ad-halus)]">buka</span>
          </div>

          <button
            type="button"
            onClick={copyScheduleToAllDays}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--ad-batas)] px-3 py-2 text-xs font-semibold text-[var(--ad-teks)] transition hover:border-[var(--ad-aksen)] hover:text-[var(--ad-aksen)]"
          >
            <Copy size={15} />
            Samakan jam
          </button>
        </div>

        <div className="space-y-3">
          {schedule.map((item) => (
            <div
              key={item.day}
              className={`rounded-xl border p-4 transition ${
                item.open
                  ? "border-[var(--ad-batas)] bg-[var(--ad-latar)]"
                  : "border-[var(--ad-batas)] bg-[var(--ad-permukaan)] opacity-80"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label
                  htmlFor={`day-${item.day}`}
                  className="flex cursor-pointer items-center gap-3"
                >
                  <input
                    id={`day-${item.day}`}
                    type="checkbox"
                    checked={item.open}
                    onChange={(event) => updateSchedule(item.day, "open", event.target.checked)}
                    className="size-4 accent-[var(--ad-aksen)]"
                  />

                  <span className="min-w-20 font-semibold">{item.day}</span>
                </label>

                {item.open ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 size={14} />
                    Buka
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-600 dark:text-red-400">
                    <XCircle size={14} />
                    Tutup
                  </span>
                )}
              </div>

              {item.open && (
                <div className="mt-4 grid grid-cols-2 gap-3 pl-7 sm:gap-5">
                  <div>
                    <label
                      htmlFor={`opening-${item.day}`}
                      className="text-xs font-medium text-[var(--ad-halus)]"
                    >
                      Jam buka
                    </label>
                    <input
                      id={`opening-${item.day}`}
                      type="time"
                      required
                      value={item.openingTime}
                      onChange={(event) =>
                        updateSchedule(item.day, "openingTime", event.target.value)
                      }
                      className={`${inputClassName} mt-1`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`closing-${item.day}`}
                      className="text-xs font-medium text-[var(--ad-halus)]"
                    >
                      Jam tutup
                    </label>
                    <input
                      id={`closing-${item.day}`}
                      type="time"
                      required
                      value={item.closingTime}
                      onChange={(event) =>
                        updateSchedule(item.day, "closingTime", event.target.value)
                      }
                      className={`${inputClassName} mt-1`}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs leading-5 text-[var(--ad-redup)]">
          Jadwal disimpan per hari. Jika hari tidak dicentang, jadwal hari tersebut disimpan sebagai
          tutup. Untuk saat ini, jam tutup harus lebih lambat daripada jam buka pada hari yang sama.
        </p>
      </section>

      <section className="rounded-2xl border border-[var(--ad-batas)] bg-[var(--ad-permukaan)] p-5 sm:p-7">
        <div className="mb-6 flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--ad-aksen)]/10 text-[var(--ad-aksen)]">
            <Phone size={21} />
          </div>

          <div>
            <h2 className="font-bold">Kontak resmi cabang</h2>
            <p className="mt-1 text-sm leading-6 text-[var(--ad-halus)]">
              Gunakan nomor WhatsApp kantor yang dikelola pihak administrasi, bukan nomor pribadi
              karyawan atau barber.
            </p>
          </div>
        </div>

        <label htmlFor="whatsapp" className="text-sm font-medium">
          Nomor WhatsApp kantor
        </label>
        <input
          id="whatsapp"
          type="tel"
          required
          maxLength={20}
          value={form.whatsapp}
          onChange={(event) => updateField("whatsapp", event.target.value)}
          placeholder="Contoh: 6281234567890"
          className={inputClassName}
        />
        <p className="mt-1.5 text-xs text-[var(--ad-redup)]">
          Gunakan nomor aktif dengan kode negara jika diperlukan, misalnya 6281234567890.
        </p>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400"
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-400"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--ad-aksen)] px-6 py-3 text-sm font-bold text-[#18191B] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? <LoaderCircle size={18} className="animate-spin" /> : <Save size={18} />}
          {saving ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
      </div>
    </form>
  );
}
