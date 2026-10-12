import type { Product } from "./types";

export function isValidHttpUrl(value?: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function hasSpatialRepresentation(product: Product): boolean {
  return Boolean(product.model3D || product.studioType || product.veroMaterialId);
}

/**
 * Capability-driven normalization.
 * A product cannot claim AR if it has no spatial representation.
 * External product URLs must be valid http(s) or they are dropped.
 */
export function normalizeProduct(product: Product): Product {
  const next: Product = { ...product };

  if (next.arEnabled && !hasSpatialRepresentation(next)) {
    next.arEnabled = false;
  }

  if (next.productUrl && !isValidHttpUrl(next.productUrl)) {
    delete next.productUrl;
  }

  if (!next.images) {
    next.images = [];
  }

  return next;
}

export function validateProduct(product: Product): string[] {
  const errors: string[] = [];
  if (!product.id) errors.push("missing id");
  if (!product.name) errors.push("missing name");
  if (product.arEnabled && !hasSpatialRepresentation(product)) {
    errors.push("arEnabled requires model3D, studioType, or veroMaterialId");
  }
  if (product.productUrl && !isValidHttpUrl(product.productUrl)) {
    errors.push("invalid productUrl");
  }
  if (product.price !== undefined && (Number.isNaN(product.price) || product.price < 0)) {
    errors.push("invalid price");
  }
  return errors;
}
