import type { Product, ProductCapabilities } from "./types";
import { isValidHttpUrl } from "./validation";

export function getProductCapabilities(product: Product): ProductCapabilities {
  const hasExternalModel = Boolean(product.model3D);
  const hasStudioMesh = Boolean(product.studioType);
  const hasMaterial = Boolean(product.veroMaterialId);
  const canStudio = hasStudioMesh || hasMaterial;
  const canAR = Boolean(product.arEnabled && (hasExternalModel || hasStudioMesh || hasMaterial));

  return {
    canStudio,
    canAR,
    canViewProduct: isValidHttpUrl(product.productUrl),
    hasExternalModel,
    isPaint: product.family === "wall",
    isFloor: product.family === "floor",
    isFurnitureLike:
      product.family === "furniture" ||
      product.family === "lighting" ||
      product.family === "decor",
    isDemo: product.collection === "demo",
    isVeroCollection: product.collection === "vero",
    spatialPreviewOnly: canAR && !hasExternalModel,
  };
}

export function formatPrice(product: Product): string | null {
  if (product.price === undefined || product.price === null) return null;
  const currency = product.currency ?? "USD";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(product.price);
  } catch {
    return `${currency} ${product.price}`;
  }
}

export function formatDimensions(product: Product): string | null {
  if (!product.dimensions) return null;
  const { width, depth, height } = product.dimensions;
  return `${width} × ${depth} × ${height} MM`;
}

export function variantSummary(product: Product): string | null {
  const parts = [product.material, product.color, product.finish].filter(Boolean);
  if (parts.length === 0) return null;
  return parts.join(" / ").toUpperCase();
}
