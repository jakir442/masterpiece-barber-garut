import type {
  IncomePeriod,
  IncomeSettings,
  IncomeSummary,
  ManualIncomeForm,
  PaymentFilter,
  PaymentMethod,
  ProfileForm,
} from "./types";

export const DEFAULT_PROFILE_IMAGE = "/profile/profile_bulat.png";

export const initialSummary: IncomeSummary = {
  totalRevenue: 0,
  totalEarnings: 0,
  totalPaid: 0,
  totalUnpaid: 0,
  totalServices: 0,
};

export const initialSettings: IncomeSettings = {
  commissionRate: 40,
  period: "bulanan",
};

export const emptyManualForm = (): ManualIncomeForm => ({
  employeeId: "",
  barberId: "",
  barberName: "",
  amount: "",
  date: new Date().toLocaleDateString("en-CA"),
  description: "",
});

export const emptyProfileForm = (): ProfileForm => ({
  email: "",
  address: "",
  dateOfBirth: "",
  photo: null,
  removePhoto: false,
});

export const statusMap: Record<PaymentFilter, string> = {
  semua: "all",
  belum_dibayar: "unpaid",
  dibayar: "paid",
};

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export const formatDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

export const currentMonth = () => {
  const now = new Date();

  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

export const formatPaymentMethod = (method: PaymentMethod) => {
  if (method === "cash") return "Tunai";
  if (method === "transfer") return "Transfer";
  return "Lainnya";
};

export async function readResponse(response: Response) {
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.message || result.error || "Permintaan tidak dapat diproses.");
  }

  return result;
}

export const isIncomePeriod = (value: string): value is IncomePeriod =>
  value === "harian" || value === "mingguan" || value === "bulanan";
