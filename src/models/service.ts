import mongoose, { Schema, type Model } from "mongoose";

export interface IService {
  nama: string;
  slug: string;
  kategori: string;
  deskripsi: string;
  durasiMenit: number;
  harga: number;
  cabang: mongoose.Types.ObjectId[];
  aktif: boolean;
  urutan: number;
}

const ServiceSchema = new Schema<IService>(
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
    kategori: {
      type: String,
      required: true,
      trim: true,
    },
    deskripsi: {
      type: String,
      default: "",
      trim: true,
    },
    durasiMenit: {
      type: Number,
      required: true,
      min: 1,
    },
    harga: {
      type: Number,
      required: true,
      min: 0,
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

const Service: Model<IService> =
  (mongoose.models.Service as Model<IService>) ||
  mongoose.model<IService>("Service", ServiceSchema);

export default Service;
