import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BriefReady — Project Brief Review",
  description:
    "Turn an incomplete client message into a verified project brief, conflict check, feasibility verdict, and scope-change estimate.",
};

export const viewport = {
  themeColor: "#F5F6F4",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${newsreader.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen overflow-x-clip bg-[#F5F6F4] font-sans text-[#14191F] antialiased selection:bg-[#D5ECE7] selection:text-[#08443C]">
        {children}
      </body>
    </html>
  );
}
