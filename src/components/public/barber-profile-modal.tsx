"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

type BarberProfileModalProps = {
  children: React.ReactNode;
};

export default function BarberProfileModal({ children }: BarberProfileModalProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        router.back();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [router]);

  return (
    <AnimatePresence>
      <motion.div
        key="barber-profile-backdrop"
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-0 backdrop-blur-md sm:p-4 lg:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            router.back();
          }
        }}
        onTouchStart={(event) => {
          if (event.target === event.currentTarget) {
            // Backdrop tetap bisa disentuh pada perangkat mobile.
          }
        }}
      >
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Profil barber"
          tabIndex={-1}
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.985 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
          className="relative h-[100dvh] w-full overflow-y-auto overscroll-contain bg-[#18191B] shadow-2xl shadow-black/40 sm:h-[92dvh] sm:max-w-6xl sm:rounded-2xl sm:border sm:border-white/10"
        >
          {children}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
