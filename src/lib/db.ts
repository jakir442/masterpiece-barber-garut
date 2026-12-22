import mongoose from "mongoose";

// Koneksi disimpan agar dipakai ulang oleh fungsi serverless di Vercel
const globalForDb = globalThis as typeof globalThis & {
  mongoosePromise?: Promise<typeof mongoose>;
};

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI belum diisi di .env.local");

  globalForDb.mongoosePromise ??= mongoose
    .connect(uri, { serverSelectionTimeoutMS: 8000 })
    .catch((error) => {
      globalForDb.mongoosePromise = undefined;
      throw error;
    });

  return globalForDb.mongoosePromise;
}
