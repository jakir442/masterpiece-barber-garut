"use client";

import { useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  MessageCircle,
  Scissors,
  UserRound,
  X,
} from "lucide-react";

import type { BarberPublic, ServicePublic } from "./types";

type BookingFormProps = {
  branchSlug: string;
  branchName: string;
  services: ServicePublic[];
  barbers: BarberPublic[];
  initialServiceSlug?: string;
  initialBarberSlug?: string;
  onClose: () => void;
};

type BookingApiResponse = {
  message?: string;
  data?: {
    kodeBooking: string;
    status: string;
    namaBarber: string;
    layanan: string;
    harga: number;
    tanggal: string;
    jam: string;
    whatsappUrl: string;
  };
};

function getToday(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

const inputClassName =
  "w-full rounded-xl border border-[#D8D0C4] bg-white px-4 py-3.5 text-sm text-[#262626] outline-none transition placeholder:text-[#9A9388] focus:border-[#C9A23F] focus:ring-2 focus:ring-[#C9A23F]/15";

export default function BookingForm({
  branchSlug,
  branchName,
  services,
  barbers,
  initialServiceSlug = "",
  initialBarberSlug = "",
  onClose,
}: BookingFormProps) {
  const availableServices = services.filter((service) => Boolean(service.slug));

  const availableBarbers = barbers.filter((barber) => Boolean(barber.slug));

  const [serviceSlug, setServiceSlug] = useState(initialServiceSlug);
  const [barberSlug, setBarberSlug] = useState(initialBarberSlug);
  const [namaPelanggan, setNamaPelanggan] = useState("");
  const [whatsappPelanggan, setWhatsappPelanggan] = useState("");
  const [tanggal, setTanggal] = useState(getToday());
  const [jam, setJam] = useState("");
  const [catatan, setCatatan] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedService = availableServices.find((service) => service.slug === serviceSlug);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setErrorMessage("");

    if (!branchSlug.trim()) {
      setErrorMessage("Cabang tidak valid. Silakan muat ulang halaman.");
      return;
    }

    if (!selectedService) {
      setErrorMessage("Silakan pilih layanan yang tersedia.");
      return;
    }

    if (namaPelanggan.trim().length < 2) {
      setErrorMessage("Nama minimal 2 karakter.");
      return;
    }

    if (!whatsappPelanggan.trim()) {
      setErrorMessage("Nomor WhatsApp wajib diisi.");
      return;
    }

    if (!tanggal || tanggal < getToday()) {
      setErrorMessage("Pilih tanggal booking yang valid.");
      return;
    }

    if (!jam) {
      setErrorMessage("Silakan pilih jam booking.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/public/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          branchSlug,
          serviceSlug,
          barberSlug,
          namaPelanggan: namaPelanggan.trim(),
          whatsappPelanggan: whatsappPelanggan.trim(),
          tanggal,
          jam,
          catatan: catatan.trim(),
        }),
      });

      const result = (await response.json()) as BookingApiResponse;

      if (!response.ok) {
        setErrorMessage(result.message || "Booking gagal dibuat. Silakan coba kembali.");
        return;
      }

      if (!result.data?.whatsappUrl) {
        setErrorMessage(
          "Booking tersimpan, tetapi tautan WhatsApp tidak tersedia. Hubungi cabang untuk konfirmasi.",
        );
        return;
      }

      // Navigasi langsung setelah respons server berhasil diterima.
      window.location.assign(result.data.whatsappUrl);
    } catch {
      setErrorMessage(
        "Tidak dapat terhubung ke server. Periksa koneksi internet dan coba kembali.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[150] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-form-title"
        className="max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-[#F7F4EE] text-[#262626] shadow-2xl sm:rounded-3xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E1D8CA] bg-[#F7F4EE]/95 px-5 py-4 backdrop-blur sm:px-7">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A68124]">
              Masterpiece Barber
            </p>
            <h2 id="booking-form-title" className="mt-1 font-display text-xl font-bold sm:text-2xl">
              Booking Appointment
            </h2>
            <p className="mt-1 text-xs text-[#777064]">{branchName}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Tutup formulir booking"
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#DED5C7] transition hover:bg-[#EAE2D5] disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-7">
          <div>
            <label htmlFor="booking-service" className="mb-2 block text-sm font-semibold">
              Pilih layanan <span className="text-[#A68124]">*</span>
            </label>

            <div className="relative">
              <Scissors
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A68124]"
              />
              <select
                id="booking-service"
                required
                value={serviceSlug}
                onChange={(event) => setServiceSlug(event.target.value)}
                className={`${inputClassName} pl-11`}
              >
                <option value="">Pilih layanan</option>
                {availableServices.map((service) => (
                  <option key={service.id} value={service.slug}>
                    {service.nama} — {formatPrice(service.harga)}
                  </option>
                ))}
              </select>
            </div>

            {selectedService && (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#E3DACD] bg-white/70 p-4">
                <div>
                  <p className="text-sm font-semibold">{selectedService.nama}</p>
                  <p className="mt-1 text-xs text-[#777064]">
                    Durasi sekitar {selectedService.durasiMenit} menit
                  </p>
                </div>
                <p className="shrink-0 text-sm font-bold text-[#A68124]">
                  {formatPrice(selectedService.harga)}
                </p>
              </div>
            )}

            {availableServices.length === 0 && (
              <p className="mt-2 text-xs leading-5 text-red-700">
                Data layanan belum tersedia atau belum memiliki slug. Booking belum dapat dilakukan.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="booking-barber" className="mb-2 block text-sm font-semibold">
              Pilih barber <span className="font-normal text-[#898174]">(opsional)</span>
            </label>

            <div className="relative">
              <UserRound
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A68124]"
              />
              <select
                id="booking-barber"
                value={barberSlug}
                onChange={(event) => setBarberSlug(event.target.value)}
                className={`${inputClassName} pl-11`}
              >
                <option value="">Barber ditentukan oleh admin</option>
                {availableBarbers.map((barber) => (
                  <option key={barber.id} value={barber.slug}>
                    {barber.nama}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="booking-name" className="mb-2 block text-sm font-semibold">
                Nama lengkap <span className="text-[#A68124]">*</span>
              </label>
              <input
                id="booking-name"
                type="text"
                autoComplete="name"
                minLength={2}
                maxLength={100}
                required
                value={namaPelanggan}
                onChange={(event) => setNamaPelanggan(event.target.value)}
                placeholder="Nama kamu"
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="booking-whatsapp" className="mb-2 block text-sm font-semibold">
                Nomor WhatsApp <span className="text-[#A68124]">*</span>
              </label>
              <div className="relative">
                <MessageCircle
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A68124]"
                />
                <input
                  id="booking-whatsapp"
                  type="tel"
                  autoComplete="tel"
                  maxLength={20}
                  required
                  value={whatsappPelanggan}
                  onChange={(event) => setWhatsappPelanggan(event.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className={`${inputClassName} pl-11`}
                />
              </div>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="booking-date" className="mb-2 block text-sm font-semibold">
                Tanggal booking <span className="text-[#A68124]">*</span>
              </label>
              <div className="relative">
                <CalendarDays
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A68124]"
                />
                <input
                  id="booking-date"
                  type="date"
                  min={getToday()}
                  required
                  value={tanggal}
                  onChange={(event) => setTanggal(event.target.value)}
                  className={`${inputClassName} pl-11`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="booking-time" className="mb-2 block text-sm font-semibold">
                Jam booking <span className="text-[#A68124]">*</span>
              </label>
              <div className="relative">
                <Clock3
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A68124]"
                />
                <input
                  id="booking-time"
                  type="time"
                  required
                  value={jam}
                  onChange={(event) => setJam(event.target.value)}
                  className={`${inputClassName} pl-11`}
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="booking-note" className="mb-2 block text-sm font-semibold">
              Catatan <span className="font-normal text-[#898174]">(opsional)</span>
            </label>
            <textarea
              id="booking-note"
              rows={3}
              maxLength={1000}
              value={catatan}
              onChange={(event) => setCatatan(event.target.value)}
              placeholder="Contoh: ingin potongan low fade..."
              className={`${inputClassName} resize-y`}
            />
            <p className="mt-1 text-right text-xs text-[#898174]">{catatan.length}/1000 karakter</p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800"
            >
              {errorMessage}
            </div>
          )}

          <div className="rounded-xl border border-[#E3DACD] bg-white/60 p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-[#A68124]" />
              <p className="text-xs leading-5 text-[#777064]">
                Booking akan disimpan dengan status menunggu konfirmasi. Setelah berhasil, WhatsApp
                cabang akan dibuka. Tekan tombol kirim di WhatsApp untuk menyampaikan konfirmasi
                kepada admin.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || availableServices.length === 0}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#C9A23F] px-6 py-3.5 text-sm font-bold text-[#262626] transition hover:bg-[#E2C56D] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Menyimpan booking...
              </>
            ) : (
              <>
                <MessageCircle size={18} />
                Buat Booking via WhatsApp
              </>
            )}
          </button>
        </form>
      </section>
    </div>
  );
}
