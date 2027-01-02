import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@fontsource/oswald/500.css";
import "@fontsource/oswald/700.css";
import "./globals.css";

const siteUrl = "https://masterpiece-barber-garut.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Masterpiece Barber Studio Garut | Barbershop",
    template: "%s | Masterpiece Barber Garut",
  },

  description:
    "Cari barbershop di Garut? Kunjungi Masterpiece Barber Studio untuk layanan potong rambut dan grooming. Lihat layanan, harga, profil barber, lokasi cabang, dan hubungi kami melalui WhatsApp.",

  applicationName: "Masterpiece Barber Studio",

  alternates: {
    canonical: "/",
  },

  keywords: [
    "Masterpiece Barber Studio",
    "barbershop Garut",
    "barber Garut",
    "tempat potong rambut Garut",
    "potong rambut pria Garut",
    "barbershop terdekat Garut",
    "harga potong rambut Garut",
    "barbershop Cisurupan",
    "barbershop Tarogong Kidul",
    "grooming Garut",
  ],

  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName: "Masterpiece Barber Studio",
    title: "Masterpiece Barber Studio Garut | Barbershop",
    description:
      "Temukan layanan potong rambut, harga, profil barber, dan lokasi cabang Masterpiece Barber Studio di Garut.",
  },

  twitter: {
    card: "summary_large_image",
    title: "Masterpiece Barber Studio Garut",
    description:
      "Informasi layanan, harga, barber, dan lokasi cabang Masterpiece Barber Studio di Garut.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  verification: {
    google: "L84BRxhPhd1yH63MSQ9ulTUNomYpjkKG9py_L8sI-5s",
  },
};

export const viewport: Viewport = {
  themeColor: "#18191B",
};

export default function RootLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="antialiased">
        {children}
        {modal}

        <Script
          src="https://viora-ai-widget.vercel.app/widget.js"
          data-organization-id="org_3OJd99L806xFLpY6PyjDynx182P"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
