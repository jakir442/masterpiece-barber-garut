"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, ImagePlus, LoaderCircle, Trash2 } from "lucide-react";

export interface ServiceImage {
  url: string;
  publicId: string;
}

export interface PreviewImage extends ServiceImage {
  previewUrl: string;
  uploading: boolean;
  localId: string;
}

interface ServiceImageGalleryProps {
  images: ServiceImage[];
  serviceName: string;
}

interface ServiceImagePickerProps {
  images: PreviewImage[];
  onRemove: (image: PreviewImage) => void;
  disabled?: boolean;
}

function ImagePlaceholder() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#F3F4F6] text-[#858990]">
      <ImagePlus size={30} />
      <span className="text-xs">Foto belum tersedia</span>
    </div>
  );
}

export function ServiceImageGallery({ images, serviceName }: ServiceImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<string[]>([]);

  const currentIndex = Math.min(activeIndex, Math.max(images.length - 1, 0));

  const currentImage = images[currentIndex];

  if (images.length === 0) {
    return (
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-[#F3F4F6]">
        <div className="flex flex-col items-center gap-3 text-[#858990]">
          <ImagePlus size={34} />
          <span className="text-xs">Belum ada foto model</span>
        </div>
      </div>
    );
  }

  const isImageFailed = !currentImage?.url || failedImages.includes(currentImage.url);

  const moveSlide = (direction: number) => {
    setActiveIndex((current) => {
      const index = Math.min(current, images.length - 1);

      return (index + direction + images.length) % images.length;
    });
  };

  return (
    <div className="relative overflow-hidden bg-[#F3F4F6]">
      {/* Foto kartu dibuat lebih tinggi, bukan lebih lebar */}
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-[#F3F4F6] p-2 sm:p-3">
        {isImageFailed ? (
          <ImagePlaceholder />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={currentImage.url}
            src={currentImage.url}
            alt={`${serviceName} - foto ${currentIndex + 1}`}
            loading="lazy"
            className="relative z-0 size-full object-contain transition-opacity duration-300"
            onError={() => {
              setFailedImages((current) =>
                current.includes(currentImage.url) ? current : [...current, currentImage.url],
              );
            }}
          />
        )}

        {/* Label foto */}
        <span className="absolute left-3 top-3 z-10 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-[#303135] shadow-sm backdrop-blur">
          Foto model
        </span>

        {/* Navigasi slideshow */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => moveSlide(-1)}
              aria-label="Foto sebelumnya"
              className="absolute left-3 top-1/2 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/90 text-[#18191B] shadow-md transition hover:border-[#C9A23F] hover:bg-white"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              type="button"
              onClick={() => moveSlide(1)}
              aria-label="Foto berikutnya"
              className="absolute right-3 top-1/2 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/90 text-[#18191B] shadow-md transition hover:border-[#C9A23F] hover:bg-white"
            >
              <ChevronRight size={20} />
            </button>

            {/* Indikator posisi foto */}
            <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-2 shadow-sm">
              {images.map((image, index) => (
                <button
                  key={`${image.publicId || image.url}-${index}`}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Tampilkan foto ${index + 1}`}
                  aria-current={index === currentIndex ? "true" : undefined}
                  className={`h-1.5 rounded-full transition-all ${
                    index === currentIndex
                      ? "w-6 bg-[#C9A23F]"
                      : "w-1.5 bg-[#B8BDC4] hover:bg-[#525558]"
                  }`}
                />
              ))}
            </div>

            <span className="absolute bottom-3 right-3 z-20 rounded-md border border-black/5 bg-white/90 px-2 py-1 text-[10px] font-semibold text-[#303135] shadow-sm">
              {currentIndex + 1}/{images.length}
            </span>
          </>
        )}
      </div>
    </div>
  );
}

export function ServiceImagePicker({
  images,
  onRemove,
  disabled = false,
}: ServiceImagePickerProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const currentIndex = Math.min(activeIndex, Math.max(images.length - 1, 0));

  const currentImage = images[currentIndex];

  const moveSlide = (direction: number) => {
    if (images.length <= 1) return;

    setActiveIndex((currentIndex + direction + images.length) % images.length);
  };

  return (
    <div className="space-y-3">
      {/* Preview foto utama pada modal */}
      <div className="overflow-hidden rounded-2xl border border-garis bg-white">
        <div className="relative flex aspect-[4/3] max-h-[420px] items-center justify-center overflow-hidden bg-[#F3F4F6] p-3 sm:aspect-[16/10] sm:p-5">
          {currentImage ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={currentImage.previewUrl}
                src={currentImage.previewUrl}
                alt={`Preview foto ${currentIndex + 1}`}
                className={`size-full object-contain transition-opacity duration-300 ${
                  currentImage.uploading ? "opacity-40" : ""
                }`}
              />

              {currentImage.uploading && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-black/20">
                  <LoaderCircle size={28} className="animate-spin text-[#C9A23F]" />
                  <span className="rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-tinta shadow-sm">
                    Mengunggah foto...
                  </span>
                </div>
              )}

              {!currentImage.uploading && (
                <span className="absolute left-3 top-3 rounded-full border border-white bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-tinta shadow-sm">
                  Foto {currentIndex + 1} dari {images.length}
                </span>
              )}

              <button
                type="button"
                onClick={() => onRemove(currentImage)}
                disabled={disabled || currentImage.uploading}
                aria-label={`Hapus foto ${currentIndex + 1}`}
                className="absolute right-3 top-3 z-20 flex size-9 items-center justify-center rounded-full border border-red-200 bg-white text-red-600 shadow-sm transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={16} />
              </button>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => moveSlide(-1)}
                    aria-label="Preview sebelumnya"
                    className="absolute left-3 top-1/2 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/95 text-tinta shadow-md transition hover:border-[#C9A23F]"
                  >
                    <ChevronLeft size={20} />
                  </button>

                  <button
                    type="button"
                    onClick={() => moveSlide(1)}
                    aria-label="Preview berikutnya"
                    className="absolute right-3 top-1/2 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/95 text-tinta shadow-md transition hover:border-[#C9A23F]"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 text-[#858990]">
              <ImagePlus size={36} />
              <p className="text-sm font-medium">Preview foto layanan</p>
              <p className="text-center text-xs">Pilih foto untuk mulai mengisi galeri</p>
            </div>
          )}
        </div>
      </div>

      {/* Thumbnail foto */}
      <div className="rounded-xl border border-garis bg-white p-3 sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-tinta">Galeri foto</p>
          <span className="text-[11px] text-redup">{images.length}/4 foto</span>
        </div>

        {images.length > 0 ? (
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {images.map((image, index) => (
              <button
                key={image.localId}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Pilih foto ${index + 1}`}
                aria-pressed={index === currentIndex}
                className={`relative overflow-hidden rounded-lg border-2 transition ${
                  index === currentIndex
                    ? "border-[#C9A23F] ring-2 ring-[#C9A23F]/15"
                    : "border-transparent hover:border-gray-300"
                }`}
              >
                <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-[#F3F4F6] p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.previewUrl}
                    alt={`Thumbnail foto ${index + 1}`}
                    className={`size-full object-contain ${image.uploading ? "opacity-40" : ""}`}
                  />

                  {image.uploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/30">
                      <LoaderCircle size={17} className="animate-spin text-[#C9A23F]" />
                    </div>
                  )}

                  {!image.uploading && (
                    <span className="absolute bottom-1 right-1 rounded bg-white/95 px-1.5 py-0.5 text-[9px] font-semibold text-tinta shadow-sm">
                      {index + 1}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-garis py-5 text-center text-xs text-redup">
            Belum ada foto yang dipilih.
          </div>
        )}

        <p className="mt-3 text-[11px] leading-5 text-redup">
          Foto ditampilkan tanpa pemotongan. Pilih thumbnail atau gunakan tombol panah untuk
          berpindah foto.
        </p>
      </div>
    </div>
  );
}
