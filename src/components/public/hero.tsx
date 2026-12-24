import { connectDB } from "@/lib/db";
import SiteSettings from "@/models/site-settings";
import { HeroClient } from "./hero-client";

const DEFAULT_SETTINGS = {
  namaBisnis: "Masterpiece Barber",
  deskripsi:
    "Potongan yang dikerjakan dengan teliti, di ruang yang nyaman. Pilih cabang terdekat dan atur kunjunganmu.",
  bookingAktif: true,
};

export async function Hero() {
  let settings = DEFAULT_SETTINGS;

  try {
    await connectDB();

    const savedSettings = await SiteSettings.findOne()
      .select("namaBisnis deskripsi bookingAktif")
      .lean();

    if (savedSettings) {
      settings = {
        namaBisnis: savedSettings.namaBisnis?.trim() || DEFAULT_SETTINGS.namaBisnis,
        deskripsi: savedSettings.deskripsi?.trim() || DEFAULT_SETTINGS.deskripsi,
        bookingAktif:
          typeof savedSettings.bookingAktif === "boolean"
            ? savedSettings.bookingAktif
            : DEFAULT_SETTINGS.bookingAktif,
      };
    }
  } catch (error) {
    console.error("Gagal memuat pengaturan Hero:", error);
  }

  return (
    <HeroClient
      namaBisnis={settings.namaBisnis}
      deskripsi={settings.deskripsi}
      bookingAktif={settings.bookingAktif}
    />
  );
}
