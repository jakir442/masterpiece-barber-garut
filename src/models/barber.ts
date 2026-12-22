import mongoose, { Schema, type Model } from "mongoose";

export interface IBarber {
  nama: string;
  slug: string;
  foto: string;
  tingkat: string;
  pengalamanTahun: number;
  deskripsi: string;
  cabang: mongoose.Types.ObjectId[];
  aktif: boolean;
  urutan: number;
}

const BarberSchema = new Schema<IBarber>(
  {
    nama: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    foto: {
      type: String,
      default: "",
    },
    tingkat: {
      type: String,
      required: true,
      trim: true,
    },
    pengalamanTahun: {
      type: Number,
      default: 0,
      min: 0,
    },
    deskripsi: {
      type: String,
      default: "",
      trim: true,
    },
    cabang: [
      {
        type: Schema.Types.ObjectId,
        ref: "Branch",
      },
    ],
    aktif: {
      type: Boolean,
      default: true,
    },
    urutan: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

const Barber: Model<IBarber> =
  (mongoose.models.Barber as Model<IBarber>) || mongoose.model<IBarber>("Barber", BarberSchema);

export default Barber;
