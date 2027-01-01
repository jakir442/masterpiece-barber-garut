import type { Metadata } from "next";

import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/authorization";
import SiteSettings from "@/models/site-settings";
import SettingsManagement from "@/components/super-admin/settings-management";

export const metadata: Metadata = {
  title: "Pengaturan Sistem | Masterpiece Barber",
  description: "Pengaturan identitas bisnis dan operasional Masterpiece Barber.",
};

export const instant = false;

const DEFAULT_SETTINGS = {
  namaBisnis: "Masterpiece Barber",
  deskripsi: "Premium Barbershop",
  whatsapp: "",
  email: "",
  alamat: "",
  jamOperasional: "Setiap hari, 09.00–21.00 WIB",
  bookingAktif: true,
  minimalBookingMenit: 60,
  maksimalBookingHari: 30,
  instagram: "",
  facebook: "",
  tiktok: "",
};

export default async function PengaturanPage() {
  await requireSuperAdmin();
  await connectDB();

  let settings = await SiteSettings.findOne().lean();

  if (!settings) {
    settings = await SiteSettings.create(DEFAULT_SETTINGS).then((doc) => doc.toObject());
  }

  const initialSettings = JSON.parse(JSON.stringify(settings));

  return <SettingsManagement initialSettings={initialSettings} />;
}
