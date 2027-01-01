import { NextResponse } from "next/server";

import { deleteSession } from "@/lib/auth";

export async function POST() {
  try {
    await deleteSession();

    return NextResponse.json({
      message: "Logout berhasil.",
    });
  } catch {
    return NextResponse.json({ message: "Gagal melakukan logout." }, { status: 500 });
  }
}
