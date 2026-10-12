import type { Brand } from "./types";

export const BRANDS: Brand[] = [
  {
    id: "vero",
    name: "VÉRO",
    retailerId: "vero-atelier",
  },
];

export function getBrand(id?: string): Brand | undefined {
  if (!id) return undefined;
  return BRANDS.find((b) => b.id === id);
}
