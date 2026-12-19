import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Header } from "@/components/header";
import { OverlayScrollbar } from "@/components/overlay-scrollbar";
import { SmoothScroll } from "@/components/smooth-scroll";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Vuement", template: "%s | Vuement" },
  description: "Sculptural, architectural and glass lighting, made in Switzerland.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={geistSans.variable}
      data-overlayscrollbars-initialize
    >
      <body data-overlayscrollbars-initialize>
        <SmoothScroll />
        <OverlayScrollbar />
        <Header />
        {children}
      </body>
    </html>
  );
}
