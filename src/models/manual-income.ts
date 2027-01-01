import mongoose, { Schema, model, models } from "mongoose";

export interface ManualIncomeDocument {
  branchId: mongoose.Types.ObjectId;
  barberId?: mongoose.Types.ObjectId;
  employeeId?: string;
  barberName: string;
  amount: number;
  date: Date;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const manualIncomeSchema = new Schema<ManualIncomeDocument>(
  {
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: [true, "Cabang wajib diisi."],
      index: true,
    },
    barberId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: undefined,
    },
    employeeId: {
      type: String,
      trim: true,
      match: [/^\d{6}$/, "ID karyawan harus terdiri dari 6 digit."],
    },
    barberName: {
      type: String,
      required: [true, "Nama karyawan wajib diisi."],
      trim: true,
      maxlength: [100, "Nama karyawan maksimal 100 karakter."],
    },
    amount: {
      type: Number,
      required: [true, "Nominal pendapatan wajib diisi."],
      min: [1, "Nominal pendapatan harus lebih dari 0."],
      validate: {
        validator(value: number) {
          return Number.isSafeInteger(value);
        },
        message: "Nominal pendapatan harus berupa bilangan bulat yang valid.",
      },
    },
    date: {
      type: Date,
      required: [true, "Tanggal pendapatan wajib diisi."],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Keterangan maksimal 500 karakter."],
      default: "",
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "manual_incomes",
  },
);

manualIncomeSchema.index({ branchId: 1, date: -1 });
manualIncomeSchema.index({ branchId: 1, barberName: 1, date: -1 });
manualIncomeSchema.index({ branchId: 1, employeeId: 1, date: -1 });

const ManualIncome =
  models.ManualIncome || model<ManualIncomeDocument>("ManualIncome", manualIncomeSchema);

export default ManualIncome;
