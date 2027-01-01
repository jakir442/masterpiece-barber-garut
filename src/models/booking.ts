import mongoose, { Schema, type Model } from "mongoose";

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface IBooking {
  kodeBooking: string;
  namaPelanggan: string;
  whatsappPelanggan: string;
  branchId: mongoose.Types.ObjectId;
  barberId?: mongoose.Types.ObjectId | null;
  employeeId?: string;
  namaBarber: string;
  layanan: string;
  harga: number;
  tanggal: Date;
  jam: string;
  catatan: string;
  status: BookingStatus;
}

const BookingSchema = new Schema<IBooking>(
  {
    kodeBooking: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    namaPelanggan: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    whatsappPelanggan: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20,
    },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      index: true,
    },
    barberId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    employeeId: {
      type: String,
      trim: true,
      match: [/^\d{6}$/, "ID karyawan harus terdiri dari 6 digit."],
      default: undefined,
    },
    namaBarber: {
      type: String,
      default: "",
      trim: true,
      maxlength: 100,
    },
    layanan: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    harga: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: (value: number) => Number.isInteger(value),
        message: "Harga harus berupa bilangan bulat.",
      },
    },
    tanggal: {
      type: Date,
      required: true,
    },
    jam: {
      type: String,
      required: true,
      trim: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    catatan: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "pending",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

BookingSchema.index({ branchId: 1, tanggal: 1, jam: 1 });
BookingSchema.index({ whatsappPelanggan: 1, tanggal: -1 });
BookingSchema.index({ createdAt: -1 });

const Booking: Model<IBooking> =
  (mongoose.models.Booking as Model<IBooking>) ||
  mongoose.model<IBooking>("Booking", BookingSchema);

export default Booking;
