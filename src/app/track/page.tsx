import type { Metadata } from "next";
import TrackClientPage from "./client-page";

export const metadata: Metadata = {
  title: "VÉRO — Live Dispatch & Atelier Tracking",
  description: "Track your commissioned architectural piece from the VÉRO atelier to your space.",
};

export default async function TrackPage(props: {
  searchParams?: Promise<{ ref?: string }>;
}) {
  const searchParams = await props.searchParams;
  const orderRef = searchParams?.ref;

  return <TrackClientPage queryRef={orderRef} />;
}

