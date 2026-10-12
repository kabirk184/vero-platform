import type { Metadata } from "next";
import OrderConfirmedClientPage from "./client-page";

export const metadata: Metadata = {
  title: "VÉRO — Order Confirmed · Bespoke Commission",
  description:
    "Your space is one step closer to becoming yours. Review your VÉRO commission record and tracking dispatch status.",
};

export default function OrderConfirmedPage() {
  return <OrderConfirmedClientPage />;
}
