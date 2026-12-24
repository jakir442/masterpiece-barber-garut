"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";

const kotak =
  "flex h-14 items-center gap-3 rounded-2xl border border-[#12352c]/15 bg-[#ffffff] px-4 transition focus-within:border-[#12352c] focus-within:ring-4 focus-within:ring-[#c9a23f]/30";

// text-base mencegah iPhone melakukan zoom saat kolom diketuk
const isian =
  "h-full min-w-0 flex-1 bg-transparent text-base text-[#10241e] outline-none [color-scheme:light] placeholder:text-[#10241e]/45 disabled:cursor-wait";

type Role = "super_admin" | "admin" | "karyawan";

type SessionResponse = {
  authenticated: boolean;
  user?: { role: Role };
};

type LoginResponse = {
  message?: string;
  user?: { role: Role };
};

function getDashboardPath(role: Role) {
  switch (role) {
    case "super_admin":
      return "/super-admin";

    case "admin":
      return "/admin";

    case "karyawan":
      return "/karyawan";
  }
}

export default function LoginPage() {
  const router = useRouter();
  const kurangiGerak = useReducedMotion();

  const [terlihat, setTerlihat] = useState(false);
  const [capsAktif, setCapsAktif] = useState(false);
  const [pesan, setPesan] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [memeriksaSession, setMemeriksaSession] = useState(true);

  useEffect(() => {
    let aktif = true;

    async function periksaSession() {
      try {
        const response = await fetch("/api/auth/session", { method: "GET", cache: "no-store" });
        if (!response.ok) return;

        const data = (await response.json()) as SessionResponse;
        if (aktif && data.authenticated && data.user) {
          router.replace(getDashboardPath(data.user.role));
        }
      } catch {
        // Pemeriksaan session gagal; pengguna tetap bisa mencoba login.
      } finally {
        if (aktif) setMemeriksaSession(false);
      }
    }

    void periksaSession();

    return () => {
      aktif = false;
    };
  }, [router]);

  const kirim = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (memuat) return;

    setMemuat(true);
    setPesan("");

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await response.json()) as LoginResponse;

      if (!response.ok || !data.user) {
        setPesan(data.message ?? "Email atau kata sandi tidak valid.");
        return;
      }

      router.replace(getDashboardPath(data.user.role));
      router.refresh();
    } catch {
      setPesan("Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.");
    } finally {
      setMemuat(false);
    }
  };

  const cekCaps = (event: KeyboardEvent<HTMLInputElement>) => {
    setCapsAktif(event.getModifierState("CapsLock"));
  };

  const sibuk = memuat || memeriksaSession;

  return (
    <main className="flex min-h-dvh flex-col bg-[#0e2a23] bg-[radial-gradient(ellipse_at_top_right,rgba(201,162,63,0.18),transparent_60%)] text-[#10241e] sm:items-center sm:justify-center sm:p-6 lg:p-10">
      <div className="flex w-full flex-1 flex-col sm:max-w-md sm:flex-none lg:grid lg:min-h-[42rem] lg:max-w-5xl lg:grid-cols-2 lg:rounded-[2rem] lg:bg-[#f5f1e6] lg:p-3 lg:shadow-2xl lg:shadow-[#000000]/40">
        {/* Panel merek: foto di laptop, kepala halaman di HP */}
        <aside className="relative flex flex-col items-center px-5 pb-12 pt-5 text-[#f5f1e6] lg:justify-between lg:overflow-hidden lg:rounded-3xl lg:p-8">
          <div className="absolute inset-0 hidden lg:block">
            <Image
              src="/cabang/tarogong-kidul.png"
              alt=""
              fill
              sizes="(min-width: 1024px) 500px, 1px"
              className="object-cover object-[center_65%] saturate-[0.6]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0e2a23] via-[#0e2a23]/70 to-[#0e2a23]/50" />
          </div>

          <Link
            href="/"
            className="group relative inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-[#f5f1e6]/30 px-4 text-sm transition-colors hover:border-[#c9a23f] hover:bg-[#c9a23f]/15 hover:text-[#e2c26a]"
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-4 transition-transform group-hover:-translate-x-1"
            />
            Kembali ke website
          </Link>

          <Image
            src="/logo/logo-transparan.png"
            alt="Masterpiece Barber Studio"
            width={544}
            height={496}
            priority
            className="relative mt-4 h-auto w-32 sm:w-36 lg:mt-0 lg:w-56"
          />

          <div className="relative hidden text-center lg:block">
            <p className="font-display text-3xl font-bold">Setiap potongan adalah karya.</p>
            <p className="mt-2 text-sm text-[#e2c26a]">Cisurupan · Tarogong Kidul</p>
          </div>
        </aside>

        {/* Panel formulir */}
        <motion.section
          initial={kurangiGerak ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative -mt-6 flex flex-1 flex-col rounded-t-[2rem] bg-[#f5f1e6] px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-8 sm:flex-none sm:rounded-[2rem] sm:p-10 sm:shadow-2xl lg:mt-0 lg:justify-center lg:px-14 lg:shadow-none"
        >
          <div className="mx-auto w-full max-w-sm">
            <h1 className="font-display text-4xl font-bold">Selamat datang</h1>
            <p className="mt-2 text-[#10241e]/70">Masuk sebagai owner atau karyawan.</p>

            <form onSubmit={kirim} className="mt-8 space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold">
                  Email
                </label>
                <div className={kotak}>
                  <Mail aria-hidden="true" className="size-5 shrink-0 text-[#7a5f17]" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    placeholder="nama@email.com"
                    required
                    disabled={sibuk}
                    className={isian}
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="password" className="text-sm font-semibold">
                    Kata sandi
                  </label>
                  <button
                    type="button"
                    onClick={() => setPesan("Lupa kata sandi? Hubungi owner untuk mengatur ulang.")}
                    className="text-sm font-semibold text-[#7a5f17] hover:underline"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
                <div className={kotak}>
                  <LockKeyhole aria-hidden="true" className="size-5 shrink-0 text-[#7a5f17]" />
                  <input
                    id="password"
                    name="password"
                    type={terlihat ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Masukkan kata sandi"
                    required
                    disabled={sibuk}
                    onKeyUp={cekCaps}
                    onBlur={() => setCapsAktif(false)}
                    className={isian}
                  />
                  <button
                    type="button"
                    onClick={() => setTerlihat((nilai) => !nilai)}
                    aria-label={terlihat ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    className="-mr-2 flex size-11 shrink-0 items-center justify-center rounded-xl text-[#10241e]/60 hover:bg-[#12352c]/5"
                  >
                    {terlihat ? (
                      <EyeOff aria-hidden="true" className="size-5" />
                    ) : (
                      <Eye aria-hidden="true" className="size-5" />
                    )}
                  </button>
                </div>
                {capsAktif && (
                  <p className="mt-2 text-sm text-[#8a5a00]">Caps Lock sedang aktif.</p>
                )}
              </div>

              <button
                type="submit"
                disabled={sibuk}
                className="group flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#12352c] font-bold text-[#f5f1e6] transition hover:bg-[#1b4a3d] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {sibuk && <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />}
                {memeriksaSession
                  ? "Memeriksa sesi..."
                  : memuat
                    ? "Memproses login..."
                    : "Masuk ke dashboard"}
                {!sibuk && (
                  <ArrowRight
                    aria-hidden="true"
                    className="size-5 text-[#e2c26a] transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>

              <p
                role="status"
                aria-live="polite"
                className={
                  pesan ? "rounded-xl bg-[#c9a23f]/20 px-4 py-3 text-center text-sm" : "sr-only"
                }
              >
                {pesan}
              </p>
            </form>

            <p className="mt-6 border-t border-[#12352c]/10 pt-5 text-center text-xs text-[#10241e]/60">
              Khusus staf. © 2026 Masterpiece Barber Studio
            </p>
          </div>
        </motion.section>
      </div>
    </main>
  );
}
