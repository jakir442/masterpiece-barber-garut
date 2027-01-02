import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { requireApiEmployee } from "@/lib/api-authorization";
import { connectDB } from "@/lib/db";
import Booking, { type BookingStatus } from "@/models/booking";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const allowedTransitions: Record<BookingStatus, BookingStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

const validStatuses: BookingStatus[] = ["pending", "confirmed", "completed", "cancelled"];

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const authorization = await requireApiEmployee();

  if (!authorization.ok) {
    return authorization.response;
  }

  try {
    await connectDB();

    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return jsonError("ID booking tidak valid.", 400);
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return jsonError("Format JSON tidak valid.", 400);
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonError("Data perubahan tidak valid.", 400);
    }

    const input = body as Record<string, unknown>;

    // Karyawan hanya boleh mengirim satu field: status.
    if (Object.keys(input).length !== 1 || typeof input.status !== "string") {
      return jsonError("Karyawan hanya diizinkan mengubah status booking.", 400);
    }

    if (!validStatuses.includes(input.status as BookingStatus)) {
      return jsonError("Status booking tidak valid.", 400);
    }

    const { id: employeeUserId, branchId, employeeId } = authorization.user;

    const assignmentConditions: Record<string, unknown>[] = [{ barberId: employeeUserId }];

    // Fallback untuk booking lama yang belum memiliki barberId.
    if (employeeId) {
      assignmentConditions.push({
        employeeId,
        $or: [{ barberId: null }, { barberId: { $exists: false } }],
      });
    }

    const booking = await Booking.findOne({
      _id: id,
      branchId,
      $or: assignmentConditions,
    });

    if (!booking) {
      return jsonError("Booking tidak ditemukan atau bukan tugas Anda.", 404);
    }

    const nextStatus = input.status as BookingStatus;

    if (!allowedTransitions[booking.status].includes(nextStatus)) {
      return jsonError(`Status ${booking.status} tidak dapat diubah menjadi ${nextStatus}.`, 400);
    }

    booking.status = nextStatus;

    await booking.save();

    return NextResponse.json({
      message: "Status booking berhasil diperbarui.",
      data: {
        _id: booking._id.toString(),
        kodeBooking: booking.kodeBooking,
        status: booking.status,
      },
    });
  } catch (error) {
    console.error("Gagal memperbarui status booking karyawan:", error);

    return jsonError("Gagal memperbarui status booking.", 500);
  }
}
