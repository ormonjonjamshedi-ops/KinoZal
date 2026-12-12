import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { getLocale } from "@/lib/kino/get-locale";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: "",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={cn("font-sans", geist.variable)}>
      <body className="min-h-screen bg-[#080f1d]">{children}</body>
    </html>
  );
}
