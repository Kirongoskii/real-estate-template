import type { Metadata } from "next";
import { Libre_Caslon_Display, Inter } from "next/font/google";
import "./globals.css";

const cormorant = Libre_Caslon_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-serif",
  display: "swap",
});

const jakarta = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kibo Residences — Architectural Residences & Villas | Nairobi",
  description:
    "Luxury monolithic limestone residences, sky suites, duplex penthouses, and Karen garden villas across Westlands, Karen, Kilimani, and Lavington, Nairobi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable}`}
    >
      <body className="antialiased selection:bg-[#9DB8D9] selection:text-[#0F1F33]">
        {children}
      </body>
    </html>
  );
}
