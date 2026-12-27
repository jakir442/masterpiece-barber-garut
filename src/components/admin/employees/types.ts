export type PaymentFilter = "semua" | "belum_dibayar" | "dibayar";
export type IncomePeriod = "harian" | "mingguan" | "bulanan";
export type PaymentMethod = "cash" | "transfer" | "other";

export type BarberIncome = {
  barberId: string;
  barberName: string;
  serviceCount: number;
  revenue: number;
  commissionRate: number;
  earnings: number;
  paid: number;
  unpaid: number;
};

export type PaymentHistory = {
  _id: string;
  barberName: string;
  amount: number;
  method: PaymentMethod;
  note?: string;
  paidAt: string;
  periodKey: string;
};

export type ManualIncome = {
  _id: string;
  barberId: string;
  employeeId: string;
  barberName: string;
  amount: number;
  date: string;
  description: string;
};

export type ManualIncomeForm = {
  employeeId: string;
  barberId: string;
  barberName: string;
  amount: string;
  date: string;
  description: string;
};

export type EmployeeLookup = {
  _id: string;
  employeeId: string;
  name: string;
  profileImage: string;
  branchId: string;
  branchName: string;
  branchNumber: string;
  employmentStartYear: number | null;
  active: boolean;
};

export type IncomeSettings = {
  commissionRate: number;
  period: IncomePeriod;
};

export type IncomeSummary = {
  totalRevenue: number;
  totalEarnings: number;
  totalPaid: number;
  totalUnpaid: number;
  totalServices: number;
};

export type IncomeResponse = {
  data: BarberIncome[];
  payments: PaymentHistory[];
  summary: IncomeSummary;
  settings: IncomeSettings;
};

export type EmployeeProfile = {
  _id: string;
  name: string;
  email: string;
  address: string;
  dateOfBirth: string;
  profileImage: string;
  active: boolean;
};

export type ProfileForm = {
  email: string;
  address: string;
  dateOfBirth: string;
  photo: File | null;
  removePhoto: boolean;
};
