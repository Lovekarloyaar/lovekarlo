import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans, Courier_Prime } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const courierPrime = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://lovekarlo.in"
  ),
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
  title: "Love Karlo — Intimate Indian Keepsakes, Letters & Stamp-Paper Notes",
  description:
    "Zero-login, privacy-first romantic keepsake studio. Craft love letters, memory gazettes, couple coupon books, timeline posters, and wax-sealed secret links.",
  openGraph: {
    title: "Love Karlo — Intimate Indian Keepsakes, Letters & Stamp-Paper Notes",
    description:
      "Zero-login, privacy-first romantic keepsake studio. Craft love letters, memory gazettes, couple coupon books, timeline posters, and wax-sealed secret links.",
    siteName: "Love Karlo",
    url: "https://lovekarlo.in",
    images: [
      {
        url: "/og-seal.png",
        width: 1200,
        height: 630,
        alt: "Love Karlo Crimson & Gold Wax Seal Envelope",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Love Karlo — Intimate Indian Keepsakes, Letters & Stamp-Paper Notes",
    description:
      "Zero-login, privacy-first romantic keepsake studio. Craft love letters, memory gazettes, couple coupon books, timeline posters, and wax-sealed secret links.",
    images: ["/og-seal.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      style={{ colorScheme: "dark" }}
      className={`${cormorant.variable} ${jakarta.variable} ${courierPrime.variable}`}
    >
      <body className="min-h-[100dvh] bg-[#090607] text-[#F6EFE6] font-sans selection:bg-[#8B1E3B]/55 selection:text-[#F6EFE6]">
        {children}
      </body>
    </html>
  );
}
