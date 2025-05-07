import type { Metadata } from "next";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "Carbon Footprint Calculator for SMEs",
  description: "Calculate your product carbon footprint and generate Digital Product Passports",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
    <body
      className={`antialiased flex flex-col min-h-screen`}
      suppressHydrationWarning // Suppresses hydration warnings
    >
      <Navbar />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
    </body>
    </html>
  );
}