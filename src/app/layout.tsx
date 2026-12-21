
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://champgladtech.com"),
  title: {
    default: "IDEYCV | Computer Village",
    template: "%s | IDEYCV",
  },
  description:
    "IDEYCV connects people with businesses, technology products, services and opportunities in Computer Village, Ikeja, Lagos.",
  applicationName: "IDEYCV",
  openGraph: {
    title: "IDEYCV | Computer Village",
    description:
      "Discover businesses, technology products, services and opportunities in Computer Village, Ikeja, Lagos.",
    url: "https://champgladtech.com",
    siteName: "IDEYCV",
    locale: "en_NG",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
