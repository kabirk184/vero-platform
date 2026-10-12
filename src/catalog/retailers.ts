import type { Retailer } from "./types";

export const RETAILERS: Retailer[] = [
  {
    id: "vero-atelier",
    name: "VÉRO Atelier",
  },
];

export function getRetailer(id?: string): Retailer | undefined {
  if (!id) return undefined;
  return RETAILERS.find((r) => r.id === id);
}
