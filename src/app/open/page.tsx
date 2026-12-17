import type { Metadata } from "next";
import SecretEnvelopeViewer from "@/components/open/SecretEnvelopeViewer";

export const metadata: Metadata = {
  title: "Someone sealed a Love Karlo note for you",
  description: "Tap to break the wax seal. Private, free, and saved nowhere.",
  openGraph: {
    title: "Someone sealed a Love Karlo note for you",
    description: "Tap to break the wax seal. Private, free, and saved nowhere.",
    siteName: "Love Karlo",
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
    title: "Someone sealed a Love Karlo note for you",
    description: "Tap to break the wax seal. Private, free, and saved nowhere.",
    images: ["/og-seal.png"],
  },
};

export default function OpenEnvelopePage() {
  return <SecretEnvelopeViewer />;
}
