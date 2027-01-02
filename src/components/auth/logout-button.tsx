"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, LoaderCircle, LogOut } from "lucide-react";

interface LogoutButtonProps {
  mode?: "admin" | "super_admin";
}

export default function LogoutButton({ mode = "admin" }: LogoutButtonProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Superadmin yang sedang membuka dashboard cabang
  // diarahkan kembali ke dashboard utama superadmin.
  const isSuperAdminInBranch =
    mode === "super_admin" && (pathname === "/admin" || pathname.startsWith("/admin/"));

  async function handleLogout() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });

      if (!response.ok) {
        throw new Error("Gagal keluar. Silakan coba kembali.");
      }

      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat keluar.");
    } finally {
      setLoading(false);
    }
  }

  if (isSuperAdminInBranch) {
    return (
      <div className="flex w-full flex-col gap-2">
        <Link
          href="/super-admin"
          className="group inline-flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl border-2 border-[#C9A23F] bg-[#C9A23F] px-4 py-3 text-center text-sm font-bold text-[#18191B] shadow-[0_4px_14px_rgba(201,162,63,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E5BF5B] hover:bg-[#E5BF5B] hover:shadow-[0_6px_20px_rgba(201,162,63,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A23F] focus-visible:ring-offset-2"
        >
          <ArrowLeft
            size={18}
            strokeWidth={2.5}
            className="shrink-0 transition-transform group-hover:-translate-x-0.5"
          />
          <span>Kembali ke Super Admin</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-2">
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-red-600 bg-red-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:border-red-700 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? <LoaderCircle size={17} className="animate-spin" /> : <LogOut size={17} />}

        <span>{loading ? "Memproses..." : "Keluar"}</span>
      </button>

      {error && (
        <p role="alert" className="text-left text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
