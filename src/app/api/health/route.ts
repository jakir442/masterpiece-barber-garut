import { connectDB } from "@/lib/db";

import { connection } from "next/server";

export async function GET() {
  await connection(); // selalu dicek saat diminta, bukan saat build
  try {
    await connectDB();
    return Response.json({ database: "terhubung" });
  } catch (error) {
    console.error(error);
    return Response.json({ database: "gagal terhubung" }, { status: 500 });
  }
}
