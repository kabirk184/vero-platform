import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { SpatialExperienceProvider } from "@/components/experience/spatial-experience";
import { CartProvider } from "@/context/cart-context";
import { OrderProvider } from "@/context/order-context";
import { CartDrawer } from "@/components/cart/cart-drawer";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "VÉRO — Spatial Interior Architecture & Digital Visualization",
  description:
    "An architectural spatial design platform bridging luxury interior studios and spatial computing. Visualize, simulate, and curate your future space before physical creation.",
  keywords: [
    "interior architecture",
    "spatial computing",
    "quiet luxury interior",
    "architectural visualization",
    "room customizer",
    "curated objects",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} dark scroll-smooth`}
    >
      <body className="min-h-screen bg-[#07080E] text-[#E8E3DA] font-sans antialiased selection:bg-[#96674C]/30 selection:text-[#E8E3DA] overflow-x-hidden">
        <CartProvider>
          <OrderProvider>
            <SpatialExperienceProvider>
              {children}
              <CartDrawer />
            </SpatialExperienceProvider>
          </OrderProvider>
        </CartProvider>
      </body>
    </html>
  );
}
