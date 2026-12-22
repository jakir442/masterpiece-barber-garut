import mongoose, { Schema, type Model } from "mongoose";

export interface IBranch {
  nama: string;
  slug: string;
  alamat: string;
  jamOperasional: string;
  whatsapp: string;
  foto: string;
  deskripsi: string;
  aktif: boolean;
  urutan: number;
}

const BranchSchema = new Schema<IBranch>(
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
    alamat: {
      type: String,
      required: true,
      trim: true,
    },
    jamOperasional: {
      type: String,
      required: true,
      trim: true,
    },
    whatsapp: {
      type: String,
      required: true,
      trim: true,
    },
    foto: {
      type: String,
      default: "",
    },
    deskripsi: {
      type: String,
      default: "",
      trim: true,
    },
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

const Branch: Model<IBranch> =
  (mongoose.models.Branch as Model<IBranch>) || mongoose.model<IBranch>("Branch", BranchSchema);

export default Branch;
