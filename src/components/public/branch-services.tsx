"use client";

import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Images,
  Scissors,
  X,
} from "lucide-react";

import BookingForm from "./booking-form";
import type { BarberPublic, ServicePublic } from "./types";

type BranchServicesProps = {
  branchSlug: string;
  branchName: string;
  services: ServicePublic[];
  barbers: BarberPublic[];
  bookingEnabled: boolean;
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

function getTargetGender(gender: ServicePublic["targetGender"]) {
  if (gender === "male") return "Pria";
  if (gender === "female") return "Wanita";
  return "Unisex";
}

export function BranchServices({
  branchSlug,
  branchName,
  services,
  barbers,
  bookingEnabled,
}: BranchServicesProps) {
  const [selectedService, setSelectedService] = useState<ServicePublic | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingServiceSlug, setBookingServiceSlug] = useState("");
  const [bookingBarberSlug, setBookingBarberSlug] = useState("");

  const selectedImages = selectedService
    ? selectedService.images?.length
      ? selectedService.images.slice(0, 4).map((image) => image.url)
      : selectedService.image
        ? [selectedService.image]
        : []
    : [];

  function openService(service: ServicePublic) {
    setSelectedService(service);
    setActiveImage(0);
  }

  function closeService() {
    setSelectedService(null);
    setActiveImage(0);
  }

  function openBooking(service: ServicePublic) {
    setBookingServiceSlug(service.slug);
    setBookingBarberSlug("");
    setIsBookingOpen(true);
  }

  function closeBooking() {
    setIsBookingOpen(false);
    setBookingServiceSlug("");
    setBookingBarberSlug("");
  }

  function showPreviousImage() {
    setActiveImage((current) => (current === 0 ? selectedImages.length - 1 : current - 1));
  }

  function showNextImage() {
    setActiveImage((current) => (current === selectedImages.length - 1 ? 0 : current + 1));
  }

  return (
    <>
      <section id="layanan" className="mt-4 scroll-mt-24">
        <div className="flex flex-col justify-between gap-5 border-b border-[#DDD5C8] pb-7 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-[#A68124]">
              <span className="h-px w-8 bg-[#C9A23F]" />
              <p className="text-xs font-bold uppercase tracking-[0.24em]">Service Menu</p>
            </div>

            <h2 className="mt-3 font-display text-3xl font-bold text-[#262626] sm:text-4xl">
              Temukan gaya terbaikmu.
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#777064]">
              Dari potongan klasik hingga gaya modern, pilih layanan yang paling sesuai dengan
              karakter dan kebutuhanmu.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2 text-sm text-[#777064]">
            <Scissors className="size-4 text-[#A68124]" />
            <span>{services.length} layanan</span>
          </div>
        </div>

        {services.length > 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => {
              const photo = service.images?.[0]?.url || service.image || "";

              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => openService(service)}
                  className="group flex h-full flex-col overflow-hidden border border-[#E6DED2] bg-white text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#C9A23F]/70 hover:shadow-[0_16px_40px_rgba(65,51,29,0.10)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A68124]"
                  aria-label={`Lihat detail layanan ${service.nama}`}
                >
                  <div className="relative aspect-[4/4.5] w-full overflow-hidden bg-[#EDE6DB]">
                    {photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={photo}
                        alt={`Foto layanan ${service.nama}`}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#F2EADF] to-[#DCD0BD]">
                        <Scissors
                          aria-hidden="true"
                          className="size-14 text-[#A68124]"
                          strokeWidth={1}
                        />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />

                    <span className="absolute left-4 top-4 border border-white/30 bg-[#F7F4EE]/95 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#514633] backdrop-blur">
                      {service.kategori}
                    </span>

                    <span className="absolute bottom-4 left-4 font-display text-5xl font-bold text-white/75">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="absolute bottom-4 right-4 flex size-10 items-center justify-center rounded-full bg-[#C9A23F] text-[#262626] transition-transform duration-300 group-hover:translate-x-1">
                      <ArrowRight aria-hidden="true" className="size-5" />
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <h3 className="font-display text-xl font-bold text-[#262626] transition-colors group-hover:text-[#A68124]">
                      {service.nama}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-[#777064]">
                      {service.deskripsi || "Informasi layanan tersedia di cabang."}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#777064]">
                      <span className="inline-flex items-center gap-2">
                        <Clock3 aria-hidden="true" className="size-4 text-[#A68124]" />
                        {service.durasiMenit} menit
                      </span>

                      <span className="h-4 w-px bg-[#DDD5C8]" />

                      <span>{getTargetGender(service.targetGender)}</span>
                    </div>

                    <div className="mt-5 flex items-end justify-between gap-3 border-t border-[#EAE3D8] pt-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-[#898174]">
                          Mulai dari
                        </p>
                        <p className="mt-1 font-display text-xl font-bold text-[#A68124]">
                          {formatPrice(service.harga)}
                        </p>
                      </div>

                      <span className="pb-1 text-xs font-semibold text-[#514633] transition-colors group-hover:text-[#A68124]">
                        Detail layanan
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 border border-dashed border-[#D8CDBB] bg-white/60 px-5 py-14 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#EEE5D6]">
              <Scissors aria-hidden="true" className="size-7 text-[#A68124]" strokeWidth={1.5} />
            </span>

            <h3 className="mt-5 font-display text-xl font-bold text-[#262626]">
              Layanan segera hadir
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#777064]">
              Layanan aktif untuk cabang ini akan ditampilkan setelah admin menambahkan data
              layanan.
            </p>
          </div>
        )}

        {selectedService && (
          <div
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-5"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeService();
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && !isBookingOpen) {
                closeService();
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="service-detail-title"
              className="relative max-h-[92dvh] w-full max-w-4xl overflow-y-auto bg-[#F7F4EE] shadow-2xl sm:max-h-[88dvh]"
            >
              <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#E1D8CA] bg-[#F7F4EE]/95 px-5 py-4 backdrop-blur sm:px-7">
                <div className="flex items-center gap-2 text-[#A68124]">
                  <Scissors className="size-4" />
                  <span className="text-xs font-bold uppercase tracking-[0.18em]">
                    Service Details
                  </span>
                </div>

                <button
                  type="button"
                  onClick={closeService}
                  aria-label="Tutup detail layanan"
                  className="flex size-10 items-center justify-center border border-[#DED5C7] text-[#514633] transition-colors hover:bg-[#EAE2D5]"
                >
                  <X className="size-5" />
                </button>
              </div>

              <div className="grid md:grid-cols-2">
                <div className="p-5 sm:p-7">
                  <div className="relative aspect-[4/4.2] overflow-hidden bg-[#E8DED0]">
                    {selectedImages.length > 0 ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={selectedImages[activeImage]}
                        alt={`${selectedService.nama} - foto ${activeImage + 1}`}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                        <Scissors className="size-14 text-[#A68124]" />
                        <span className="text-sm text-[#777064]">Foto belum tersedia</span>
                      </div>
                    )}

                    {selectedImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={showPreviousImage}
                          aria-label="Foto sebelumnya"
                          className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#F7F4EE]/90 text-[#262626] shadow transition-colors hover:bg-white"
                        >
                          <ChevronLeft className="size-5" />
                        </button>

                        <button
                          type="button"
                          onClick={showNextImage}
                          aria-label="Foto berikutnya"
                          className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#F7F4EE]/90 text-[#262626] shadow transition-colors hover:bg-white"
                        >
                          <ChevronRight className="size-5" />
                        </button>

                        <span className="absolute bottom-3 right-3 bg-black/65 px-3 py-2 text-xs font-medium text-white">
                          {activeImage + 1} / {selectedImages.length}
                        </span>
                      </>
                    )}
                  </div>

                  {selectedImages.length > 1 && (
                    <div className="mt-3 grid grid-cols-4 gap-3">
                      {selectedImages.map((image, index) => (
                        <button
                          key={`${image}-${index}`}
                          type="button"
                          onClick={() => setActiveImage(index)}
                          aria-label={`Lihat foto ${index + 1}`}
                          aria-pressed={activeImage === index}
                          className={`relative aspect-square overflow-hidden border-2 transition-colors ${
                            activeImage === index
                              ? "border-[#B18B2E]"
                              : "border-transparent opacity-70 hover:opacity-100"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={image}
                            alt={`${selectedService.nama} - thumbnail ${index + 1}`}
                            className="absolute inset-0 h-full w-full object-cover"
                            loading="lazy"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  <p className="mt-3 flex items-center gap-2 text-xs text-[#898174]">
                    <Images className="size-4" />
                    {selectedImages.length} foto layanan
                  </p>
                </div>

                <div className="flex flex-col px-5 pb-7 sm:px-7 sm:pb-8 md:pt-7">
                  <span className="w-fit border border-[#D8C59A] bg-[#EEE5D6] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#80631F]">
                    {selectedService.kategori}
                  </span>

                  <h2
                    id="service-detail-title"
                    className="mt-5 font-display text-3xl font-bold leading-tight text-[#262626] sm:text-4xl"
                  >
                    {selectedService.nama}
                  </h2>

                  <p className="mt-4 text-sm leading-7 text-[#70695F]">
                    {selectedService.deskripsi ||
                      "Hubungi cabang untuk mendapatkan informasi lebih lanjut mengenai layanan ini."}
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="border border-[#E3DACD] bg-white/70 p-4">
                      <Clock3 className="size-5 text-[#A68124]" />
                      <p className="mt-3 text-xs text-[#898174]">Durasi</p>
                      <p className="mt-1 text-sm font-bold text-[#262626]">
                        {selectedService.durasiMenit} menit
                      </p>
                    </div>

                    <div className="border border-[#E3DACD] bg-white/70 p-4">
                      <Check className="size-5 text-[#A68124]" />
                      <p className="mt-3 text-xs text-[#898174]">Untuk</p>
                      <p className="mt-1 text-sm font-bold text-[#262626]">
                        {getTargetGender(selectedService.targetGender)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 border-y border-[#DDD5C8] py-5">
                    <p className="text-xs uppercase tracking-[0.15em] text-[#898174]">
                      Harga layanan
                    </p>
                    <p className="mt-2 font-display text-3xl font-bold text-[#A68124]">
                      {formatPrice(selectedService.harga)}
                    </p>
                  </div>

                  <p className="mt-4 text-xs leading-5 text-[#898174]">
                    Harga dan ketersediaan mengikuti informasi layanan di cabang ini.
                  </p>

                  {bookingEnabled && (
                    <button
                      type="button"
                      onClick={() => openBooking(selectedService)}
                      disabled={!selectedService.slug}
                      className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[#C9A23F] px-5 py-3 text-sm font-bold text-[#262626] transition-colors hover:bg-[#D9B955] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <CalendarDays className="size-4" />
                      Booking Layanan Ini
                      <ArrowRight className="size-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={closeService}
                    className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 border border-[#D6CFC3] bg-white/60 px-5 py-3 text-sm font-semibold text-[#262626] transition-colors hover:border-[#C9A23F] hover:bg-white"
                  >
                    Kembali ke daftar layanan
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {isBookingOpen && (
        <BookingForm
          key={`${branchSlug}-${bookingServiceSlug}-${bookingBarberSlug}`}
          branchSlug={branchSlug}
          branchName={branchName}
          services={services}
          barbers={barbers}
          initialServiceSlug={bookingServiceSlug}
          initialBarberSlug={bookingBarberSlug}
          onClose={closeBooking}
        />
      )}
    </>
  );
}
