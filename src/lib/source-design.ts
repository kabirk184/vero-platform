import type { StudioDesignState, PlacedFurniture } from "@/components/studio/types";
import { getProduct, productForMaterial, productForStudioType } from "@/catalog";
import type { Product } from "@/catalog";

export interface SourcedLine {
  product: Product;
  role: "object" | "wall" | "floor";
  instanceCount: number;
}

export function sourceProductsFromDesign(state: Pick<StudioDesignState, "furniture" | "wallMaterialId" | "floorMaterialId">): SourcedLine[] {
  const lines: SourcedLine[] = [];
  const counts = new Map<string, number>();

  state.furniture.forEach((item) => {
    const product =
      (item.productId ? getProduct(item.productId) : undefined) ??
      productForStudioType(item.type);
    if (!product) return;
    counts.set(product.id, (counts.get(product.id) ?? 0) + 1);
  });

  counts.forEach((instanceCount, id) => {
    const product = getProduct(id);
    if (product) lines.push({ product, role: "object", instanceCount });
  });

  const wall = productForMaterial(state.wallMaterialId);
  if (wall) lines.push({ product: wall, role: "wall", instanceCount: 1 });

  const floor = productForMaterial(state.floorMaterialId);
  if (floor) lines.push({ product: floor, role: "floor", instanceCount: 1 });

  return lines;
}

export function sourceProductsFromAR(furniture: PlacedFurniture[], wallMaterialId: string | null): SourcedLine[] {
  return sourceProductsFromDesign({
    furniture,
    wallMaterialId: wallMaterialId ?? "",
    floorMaterialId: "",
  });
}
