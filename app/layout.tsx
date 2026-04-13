import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import { SessionProvider } from "next-auth/react";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "KilobyteSpot",
    template: "%s | KilobyteSpot",
  },
  description:
    "A next-generation tech blog for Gen Z developers, gamers, and tech enthusiasts. Read, earn XP, level up.",
  keywords: ["tech blog", "programming", "gaming", "developers", "Gen Z"],
  openGraph: {
    title: "KilobyteSpot",
    description: "Read tech. Earn XP. Level up.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0a0a12] text-[#f0f0ff]">
        <SessionProvider>
          {children}
        </SessionProvider>
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "rgba(15, 15, 30, 0.95)",
              border: "1px solid rgba(124, 58, 237, 0.3)",
              color: "#f0f0ff",
            },
          }}
        />
      </body>
    </html>
  );
}
