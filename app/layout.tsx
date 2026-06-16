import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "leaflet/dist/leaflet.css";
import "./globals.css";

import { Analytics } from "@vercel/analytics/next";
import { BottomNav } from "@/components/features/BottomNav";
import { SOSButton } from "@/components/features/SOSButton";
import { LocaleToggle } from "@/components/features/locale-toggle";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "BeReady", template: "%s · BeReady" },
  description: "Offline-first emergency preparedness — works when the network doesn't.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "BeReady",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-950 to-zinc-900 text-zinc-50 antialiased`}
      >
        {/* Content area — pages own their padding; nav/FAB float above. */}
        <main>{children}</main>

        <LocaleToggle />
        <BottomNav />
        <SOSButton />
        <Analytics />
      </body>
    </html>
  );
}
