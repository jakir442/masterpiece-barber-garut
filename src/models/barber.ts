import mongoose, { Schema, type Model } from "mongoose";

export interface IBarberSocialMedia {
  instagram: string;
  tiktok: string;
  facebook: string;
  youtube: string;
}

export interface IBarber {
  userId?: mongoose.Types.ObjectId | null;
  nama: string;
  slug: string;
  foto: string;
  tingkat: string;
  pengalamanTahun: number;
  deskripsi: string;
  mediaSosial?: Partial<IBarberSocialMedia>;
  cabang: mongoose.Types.ObjectId[];
  aktif: boolean;
  urutan: number;
}

const BarberSchema = new Schema<IBarber>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    nama: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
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
      trim: true,
    },
    tingkat: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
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
      maxlength: 2000,
    },
    mediaSosial: {
      instagram: {
        type: String,
        trim: true,
        default: "",
        maxlength: 300,
      },
      tiktok: {
        type: String,
        trim: true,
        default: "",
        maxlength: 300,
      },
      facebook: {
        type: String,
        trim: true,
        default: "",
        maxlength: 300,
      },
      youtube: {
        type: String,
        trim: true,
        default: "",
        maxlength: 300,
      },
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

// Satu akun User maksimal memiliki satu profil Barber.
// Profil lama tanpa userId tetap diperbolehkan.
BarberSchema.index(
  { userId: 1 },
  {
    unique: true,
    sparse: true,
    name: "unique_barber_user",
  },
);

const Barber: Model<IBarber> =
  (mongoose.models.Barber as Model<IBarber>) || mongoose.model<IBarber>("Barber", BarberSchema);

export default Barber;
