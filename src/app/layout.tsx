import type { Metadata } from "next";
import { Anton, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PIZZA H! — Wood-Fired Artisanal Pizza",
  description:
    "48-hour fermented dough, hand-crushed San Marzano tomatoes, and blistered wood-fired crusts crafted fresh to order.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${anton.variable} ${plusJakarta.variable}`}>
      <body>
        <CartProvider>
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
        </CartProvider>
      </body>
    </html>
  );
}
