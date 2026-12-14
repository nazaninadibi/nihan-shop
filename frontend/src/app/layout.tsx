
import type { Metadata } from "next";
import "./globals.css";
import SiteHeader from "./components/SiteHeader";
import Footer from "./components/home/Footer";
import { FavoritesProvider } from "./components/products/FavoritesProvider";

export const metadata: Metadata = {
  title: "NIHAN | فروشگاه پوشاک",
  description: "فروشگاه آنلاین پوشاک نیهان؛ انتخابی برای استایل خاص شما.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen antialiased">
        <FavoritesProvider>
          <SiteHeader />
          {children}
          <Footer />
        </FavoritesProvider>
      </body>
    </html>
  );
}
