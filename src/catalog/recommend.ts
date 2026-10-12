import type { Product } from "./types";
import { getProduct, getProductsByIds, listProducts } from "./source";

export function completeTheSpace(product: Product, limit = 3): Product[] {
  const explicit = getProductsByIds(product.completesWith ?? []).filter((p) => p.id !== product.id);
  if (explicit.length >= limit) return explicit.slice(0, limit);

  const tokens = [product.material, product.color, product.finish]
    .filter(Boolean)
    .map((t) => t!.toLowerCase());

  const scored = listProducts()
    .filter((p) => p.id !== product.id && !p.metadata?.placeholder)
    .map((candidate) => {
      let score = 0;
      if (candidate.family !== product.family) score += 2;
      const hay = `${candidate.material ?? ""} ${candidate.color ?? ""} ${candidate.finish ?? ""} ${candidate.name}`.toLowerCase();
      tokens.forEach((token) => {
        if (token.length > 2 && hay.includes(token)) score += 3;
      });
      return { candidate, score };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((row) => row.candidate);

  const merged: Product[] = [...explicit];
  for (const item of scored) {
    if (merged.length >= limit) break;
    if (!merged.some((p) => p.id === item.id)) merged.push(item);
  }
  return merged.slice(0, limit);
}

export function productForStudioType(type: string): Product | undefined {
  return listProducts().find((p) => p.studioType === type && p.collection === "vero");
}

export function productForMaterial(materialId: string): Product | undefined {
  return listProducts().find((p) => p.veroMaterialId === materialId);
}

export { getProduct };
