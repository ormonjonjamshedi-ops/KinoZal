import type { Metadata } from "next";
import QueryProvider from "./query-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Корбарон · Феҳрист",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tg">
      <body className="min-h-screen bg-[#f7f8fc] text-slate-900 antialiased">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
