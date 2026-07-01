import type { Metadata } from "next";
import { Inter, Noto_Serif_JP } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoSerifJP = Noto_Serif_JP({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-noto-serif-jp",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MangaMirai — Predict What Happens Next in Manga",
  description:
    "MangaMirai turns manga theories into simple prediction markets. Make your pick, track your accuracy, and climb the fan leaderboard. Spoiler-safe. Fan-powered.",
  keywords: [
    "manga predictions",
    "prediction market",
    "anime",
    "manga leaderboard",
    "MangaMirai",
  ],
  openGraph: {
    title: "MangaMirai — Predict What Happens Next in Manga",
    description: "Spoiler-safe manga prediction markets for fans.",
    type: "website",
  },
  // Orynth site verification
  other: {
    "ory-verify": "orynth-82dbd1dc1422467180f6e3686e1d92af",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${notoSerifJP.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
