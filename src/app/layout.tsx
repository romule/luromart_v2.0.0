import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { StatusAlertProvider } from "@/components/StatusAlert";
import { LocaleProvider } from "@/components/LocaleProvider";
import { getAdminLocale, getPublicLocale } from "@/i18n/server";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Art Studio",
  description: "Manage your art classes and schedule.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [publicLocale, adminLocale] = await Promise.all([
    getPublicLocale(),
    getAdminLocale(),
  ]);

  return (
    <html
      lang={publicLocale}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col overflow-x-hidden"
      >
        <LocaleProvider
          initialPublicLocale={publicLocale}
          initialAdminLocale={adminLocale}
        >
          <StatusAlertProvider>
            <Navbar />
            <main className="flex-1 flex flex-col">{children}</main>
          </StatusAlertProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
