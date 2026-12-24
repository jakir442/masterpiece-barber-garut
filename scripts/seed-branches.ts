import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import mongoose from "mongoose";
import { connectDB } from "../src/lib/db";
import Branch from "../src/models/branch";

const branches = [
  {
    nama: "Masterpiece Barber Cisurupan",
    slug: "cabang-1",
    alamat: "Alamat belum diatur",
    jamOperasional: "Jam operasional belum diatur",
    whatsapp: "Nomor WhatsApp belum diatur",
    foto: "",
    deskripsi: "Cabang Masterpiece Barber Cisurupan.",
    aktif: true,
    urutan: 1,
  },
  {
    nama: "Masterpiece Barber Tarogong Kidul",
    slug: "cabang-2",
    alamat: "Alamat belum diatur",
    jamOperasional: "Jam operasional belum diatur",
    whatsapp: "Nomor WhatsApp belum diatur",
    foto: "",
    deskripsi: "Cabang Masterpiece Barber Tarogong Kidul.",
    aktif: true,
    urutan: 2,
  },
];

async function seedBranches() {
  try {
    await connectDB();

    for (const branchData of branches) {
      const branch = await Branch.findOneAndUpdate(
        { slug: branchData.slug },
        { $setOnInsert: branchData },
        {
          upsert: true,
          new: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        },
      );

      console.log(`✓ ${branch.nama} | ${branch.slug} | ${branch._id}`);
    }

    console.log("\nData cabang berhasil diperiksa.");
  } catch (error) {
    console.error("Gagal membuat data cabang:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void seedBranches();
