import type { Metadata } from "next";
import "@fontsource/oswald/500.css";
import "@fontsource/oswald/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Masterpiece Barber Studio",
  description: "Barbershop di Garut untuk pria, wanita, dan anak-anak.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="antialiased">{children}</body>
    </html>
  );
}
