import { FURNITURE_CATALOG, PlacedFurniture } from "@/components/studio/types";
import type { Product, ProductVariant } from "./types";

export interface SpatialIntent {
  productId: string;
  variantId?: string;
}

export function resolveVariants(
  product: Product,
  variantId?: string
): { fabricId?: string; frameId?: string; veroMaterialId?: string } {
  const variants = product.variants ?? [];
  const selected = variants.find((v) => v.id === variantId);
  const defaults = variants.filter((v) => v.id === product.defaultVariantId);

  const fabricId =
    selected?.fabricId ?? defaults.find((v) => v.fabricId)?.fabricId ?? variants.find((v) => v.fabricId)?.fabricId;
  const frameId =
    selected?.frameId ?? defaults.find((v) => v.frameId)?.frameId ?? variants.find((v) => v.frameId)?.frameId;
  const veroMaterialId =
    selected?.veroMaterialId ?? product.veroMaterialId;

  return { fabricId, frameId, veroMaterialId };
}

export function productToPlacedFurniture(
  product: Product,
  options: {
    instanceId: string;
    position?: [number, number, number];
    variantId?: string;
  }
): PlacedFurniture | null {
  if (!product.studioType) return null;
  const catalogItem = FURNITURE_CATALOG.find((f) => f.type === product.studioType);
  if (!catalogItem) return null;

  const { fabricId, frameId } = resolveVariants(product, options.variantId);
  const dim = product.dimensions;
  const dimensions = dim
    ? `${dim.width} × ${dim.depth} × ${dim.height} MM`
    : catalogItem.dimensions;

  return {
    instanceId: options.instanceId,
    type: catalogItem.type,
    name: product.name,
    category: catalogItem.category,
    position: options.position ?? [(Math.random() - 0.5) * 2.5, 0, (Math.random() - 0.5) * 2.5],
    rotationY: 0,
    scale: 1,
    fabricId: fabricId ?? catalogItem.availableFabrics?.[0]?.id,
    frameId: frameId ?? catalogItem.availableFrames?.[0]?.id,
    designer: catalogItem.designer,
    dimensions,
    price: catalogItem.price,
    productId: product.id,
  };
}

export function applyVariantToFurniture(
  item: PlacedFurniture,
  product: Product,
  variant: ProductVariant
): PlacedFurniture {
  return {
    ...item,
    fabricId: variant.fabricId ?? item.fabricId,
    frameId: variant.frameId ?? item.frameId,
  };
}
