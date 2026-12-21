import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const sourceSans = Source_Sans_3({
  variable: "--font-source",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "Clear the House — Empty the house. Not your wallet.",
  description:
    "Michigan estate cleanout and liquidation marketplace. Homeowners list a property, local businesses compete with offers, and the best path gets the house cleared.",
  openGraph: {
    title: "Clear the House — Empty the house. Not your wallet.",
    description:
      "Michigan estate cleanout and liquidation marketplace. Homeowners list a property, local businesses compete with offers, and the best path gets the house cleared.",
    url: siteUrl(),
    siteName: "Clear the House",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${sourceSans.variable} antialiased`}>
        <Header />
        <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
