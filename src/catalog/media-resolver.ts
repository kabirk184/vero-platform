import type { Product } from "./types";
import { VERO_ASSET_MANIFEST } from "./manifest";

/**
 * Unified Product Media Resolver
 * Resolves the real media path, thumbnail, and 3D model reference for any product.
 */
export interface ResolvedProductMedia {
  primaryImage: string | null;
  images: string[];
  thumbnail: string | null;
  modelUrl: string | null;
  hasPhotoMedia: boolean;
  isMaterialOnly: boolean;
}

// Built-in verified local photography mapping for VÉRO collection items
const LOCAL_PRODUCT_IMAGES: Record<string, string[]> = {
  "vero-product-sofa-001": ["/images/products/vero-sofa-001.jpg"],
  "vero-sofa-001": ["/images/products/vero-sofa-001.jpg"],
  "vero-lounge-001": ["/images/products/vero-lounge-001.jpg"],
  "vero-coffee-table-001": ["/images/products/vero-coffee-table-001.jpg"],
  "vero-dining-table-001": ["/images/products/vero-dining-table-001.jpg"],
  "vero-floor-lamp-001": ["/images/products/vero-floor-lamp-001.jpg"],
};

export function resolveProductMedia(product: Product): ResolvedProductMedia {
  const isMaterialOnly = product.family === "wall" || product.family === "floor";

  // 1. Check if product already has explicit images in record
  if (product.images && product.images.length > 0) {
    return {
      primaryImage: product.images[0],
      images: product.images,
      thumbnail: product.thumbnail ?? product.images[0],
      modelUrl: product.model3D ?? null,
      hasPhotoMedia: true,
      isMaterialOnly,
    };
  }

  // 2. Check local verified high-resolution photography
  if (LOCAL_PRODUCT_IMAGES[product.id]) {
    const images = LOCAL_PRODUCT_IMAGES[product.id];
    return {
      primaryImage: images[0],
      images,
      thumbnail: images[0],
      modelUrl: product.model3D ?? null,
      hasPhotoMedia: true,
      isMaterialOnly,
    };
  }

  // 3. Check 3D Asset Manifest linkage
  const asset = VERO_ASSET_MANIFEST.find((a) => a.id === product.id);
  if (asset) {
    return {
      primaryImage: null,
      images: [],
      thumbnail: asset.thumbnailUrl,
      modelUrl: asset.modelUrl,
      hasPhotoMedia: false,
      isMaterialOnly,
    };
  }

  return {
    primaryImage: null,
    images: [],
    thumbnail: null,
    modelUrl: null,
    hasPhotoMedia: false,
    isMaterialOnly,
  };
}
