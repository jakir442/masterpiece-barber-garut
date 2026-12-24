
import mongoose, { Schema, model, models } from "mongoose";

export type UserRole = "super_admin" | "admin" | "karyawan";

export interface UserDocument {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  branchId: mongoose.Types.ObjectId | null;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    name: {
      type: String,
      required: [true, "Nama wajib diisi."],
      trim: true,
      minlength: [2, "Nama minimal 2 karakter."],
      maxlength: [100, "Nama maksimal 100 karakter."],
    },

    email: {
      type: String,
      required: [true, "Email wajib diisi."],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, "Email maksimal 254 karakter."],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Format email tidak valid."],
    },

    password: {
      type: String,
      required: [true, "Password wajib diisi."],
      select: false,
      minlength: [8, "Password minimal 8 karakter."],
      validate: {
        validator(value: string) {
          return Buffer.byteLength(value, "utf8") <= 72;
        },
        message: "Password tidak boleh melebihi 72 byte.",
      },
    },

    role: {
      type: String,
      enum: {
        values: ["super_admin", "admin", "karyawan"],
        message: "Role harus super_admin, admin, atau karyawan.",
      },
      required: true,
      default: "admin",
    },

    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      default: null,
    },

    active: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "users",
  },
);

userSchema.pre("validate", function () {
  if (this.role === "super_admin" && this.branchId != null) {
    this.invalidate(
      "branchId",
      "Super Admin tidak boleh terikat pada satu cabang.",
    );
  }

  if (
    (this.role === "admin" || this.role === "karyawan") &&
    this.branchId == null
  ) {
    this.invalidate(
      "branchId",
      "Admin dan karyawan wajib memiliki cabang.",
    );
  }
});

const User = models.User || model<UserDocument>("User", userSchema);

export default User;