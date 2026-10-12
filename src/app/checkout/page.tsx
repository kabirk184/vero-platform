import type { Metadata } from "next";
import CheckoutClientPage from "./client-page";

export const metadata: Metadata = {
  title: "VÉRO — Atelier Checkout & Spatial Commission",
  description:
    "Review acquisition ledger, configure architectural delivery method, and finalize your bespoke furniture commission.",
};

export default function CheckoutPage() {
  return <CheckoutClientPage />;
}
