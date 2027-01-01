import { connectDB } from "@/lib/db";
import SiteSettings from "@/models/site-settings";
import HeaderClient from "./header-client";

export default async function Header() {
  let namaBisnis = "Masterpiece Barber";

  try {
    await connectDB();

    const settings = await SiteSettings.findOne().select("namaBisnis").lean();

    if (settings?.namaBisnis?.trim()) {
      namaBisnis = settings.namaBisnis.trim();
    }
  } catch (error) {
    console.error("Gagal memuat pengaturan header:", error);
  }

  return <HeaderClient namaBisnis={namaBisnis} />;
}
