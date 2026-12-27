import mongoose, { Schema, type Model } from "mongoose";

export interface EmployeeCounterDocument {
  year: number;
  branchCode: string;
  sequence: number;
  createdAt: Date;
  updatedAt: Date;
}

const employeeCounterSchema = new Schema<EmployeeCounterDocument>(
  {
    year: {
      type: Number,
      required: true,
      min: 2000,
      max: 2099,
    },
    branchCode: {
      type: String,
      required: true,
      match: /^\d{2}$/,
    },
    sequence: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      max: 99,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "employee_counters",
  },
);

employeeCounterSchema.index(
  { year: 1, branchCode: 1 },
  {
    unique: true,
    name: "unique_employee_counter_year_branch",
  },
);

const EmployeeCounter: Model<EmployeeCounterDocument> =
  (mongoose.models.EmployeeCounter as Model<EmployeeCounterDocument>) ||
  mongoose.model<EmployeeCounterDocument>("EmployeeCounter", employeeCounterSchema);

export default EmployeeCounter;
