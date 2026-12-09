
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
    default: "CHAMPGLAD ICT SERVICES LIMITED",
    template: "%s | CHAMPGLAD ICT SERVICES LIMITED",
  },
  description:
    "Your Trusted Partner for ICT Solutions and Digital Services. Explore technology products, professional repairs, software solutions, and IT services from Champglad ICT Services Limited.",
  applicationName: "CHAMPGLAD ICT SERVICES LIMITED",
  openGraph: {
    title: "CHAMPGLAD ICT SERVICES LIMITED",
    description:
      "Your Trusted Partner for ICT Solutions and Digital Services.",
    url: "https://champgladtech.com",
    siteName: "CHAMPGLAD ICT SERVICES LIMITED",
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
