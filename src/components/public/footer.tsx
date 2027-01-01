import { connectDB } from "@/lib/db";
import SiteSettings from "@/models/site-settings";
import FooterClient from "./footer-client";

const DEFAULT_SETTINGS = {
  namaBisnis: "Masterpiece Barber Studio",
  deskripsi:
    "Lebih dari sekadar potong rambut. Temukan gaya yang mencerminkan karakter, kenyamanan, dan kepercayaan dirimu bersama Masterpiece Barber Studio, Garut.",
  whatsapp: "",
  email: "",
  alamat: "",
  jamOperasional: "",
  instagram: "",
  facebook: "",
  tiktok: "",
  youtube: "",
};

export default async function Footer() {
  let settings = DEFAULT_SETTINGS;

  try {
    await connectDB();

    const savedSettings = await SiteSettings.findOne()
      .select(
        "namaBisnis deskripsi whatsapp email alamat jamOperasional instagram facebook tiktok youtube",
      )
      .lean();

    if (savedSettings) {
      settings = {
        namaBisnis: savedSettings.namaBisnis || DEFAULT_SETTINGS.namaBisnis,
        deskripsi: savedSettings.deskripsi || DEFAULT_SETTINGS.deskripsi,
        whatsapp: savedSettings.whatsapp || "",
        email: savedSettings.email || "",
        alamat: savedSettings.alamat || "",
        jamOperasional: savedSettings.jamOperasional || "",
        instagram: savedSettings.instagram || "",
        facebook: savedSettings.facebook || "",
        tiktok: savedSettings.tiktok || "",
        youtube: savedSettings.youtube || "",
      };
    }
  } catch (error) {
    console.error("Gagal memuat pengaturan footer:", error);
  }

  return <FooterClient settings={settings} />;
}
