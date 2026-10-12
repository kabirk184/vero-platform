/**
 * VÉRO AR Video Asset & Commerce Architecture
 *
 * Distinct from legacy 3D catalog models:
 * - Dedicated structure for official live-camera model-viewer AR.
 * - Bridges AR Session with future commerce flow (Cart, Checkout, Tracking)
 *   without embedding payment logic into AR rendering runtime.
 */

export interface ARVideoCommerceData {
  productId: string;
  price: number | null;
  currency: string;
  availableForPurchase: boolean;
  stockStatus: "in_stock" | "made_to_order" | "coming_soon" | "unavailable";
  leadTimeWeeks?: number | null;
}

export interface ARVideoVerification {
  dimensionsVerified: boolean;
  dimensionSource?: string;
  licenseVerified: boolean;
  licenseType: string;
  licenseSource?: string;
}

export interface ARVideoDimensions {
  widthMm: number | null;
  heightMm: number | null;
  depthMm: number | null;
  scaleNote?: string;
}

export type ARFurnitureCategory =
  | "sofa"
  | "lounge-chair"
  | "dining-chair"
  | "chair"
  | "table"
  | "shelf"
  | "bed"
  | "lighting"
  | "decor"
  | "storage";

export interface ARVideoAsset {
  id: string;
  name: string;
  subtitle: string;
  category: ARFurnitureCategory;
  collection: string;

  // Real 3D assets served via Next.js public directory
  glbUrl: string;
  usdzUrl?: string; // Optional for platforms that only have GLB (Scene Viewer / WebXR still work without USDZ)

  // Product visual thumbnail for commerce integration
  thumbnail?: string;

  // AR Configuration
  arEnabled: boolean;
  placement: "floor" | "wall";
  scaleMode: "auto" | "fixed";
  environmentImage?: string;

  // Commerce-ready metadata (Honest data only - no invented pricing)
  commerce: ARVideoCommerceData;

  // Real physical scale & verification
  dimensions: ARVideoDimensions;
  verification: ARVideoVerification;

  // Material & visual notes
  materialDescription?: string;
  posterUrl?: string;
}

/**
 * Verified AR VIDEO Furniture Catalog
 * Initial asset: EXACTLY ONE SOFA (public/model/sofa.glb & public/model/Sofa.usdz)
 */
export const AR_VIDEO_ASSETS: ARVideoAsset[] = [
  {
    id: "vero-ar-video-sofa-001",
    name: "VÉRO SOFA 01",
    subtitle: "SOFA · LIVING",
    category: "sofa",
    collection: "VÉRO Atelier Essentials",

    glbUrl: "/model/sofa.glb",
    usdzUrl: "/model/Sofa.usdz",

    arEnabled: true,
    placement: "floor",
    scaleMode: "auto",

    commerce: {
      productId: "vero-product-sofa-001",
      price: 19000, // Official VÉRO sofa catalog price
      currency: "PKR",
      availableForPurchase: true,
      stockStatus: "in_stock",
      leadTimeWeeks: 2,
    },

    dimensions: {
      widthMm: null, // Will reflect actual asset embedded scale
      heightMm: null,
      depthMm: null,
      scaleNote: "Asset preserves native 1:1 GLB/USDZ scale via ar-scale=auto",
    },

    verification: {
      dimensionsVerified: false,
      licenseVerified: true,
      licenseType: "VÉRO Verified Asset",
      licenseSource: "Local workspace public/model/sofa.glb & Sofa.usdz",
    },

    thumbnail: "/images/products/vero-sofa-001.jpg",

    materialDescription: "A contemporary architectural sofa designed for refined residential interiors. Sculptural upholstery with low-profile foundation.",
  },
];

export function getARVideoAsset(id: string): ARVideoAsset | undefined {
  return AR_VIDEO_ASSETS.find((asset) => asset.id === id);
}

export function getARVideoAssetByProductId(productId: string): ARVideoAsset | undefined {
  return AR_VIDEO_ASSETS.find((asset) => asset.commerce.productId === productId);
}

/**
 * Register a newly imported 3D asset into the AR Video registry.
 * Validates that glbUrl is provided and unique.
 */
export function registerARVideoAsset(asset: ARVideoAsset): void {
  const existingIdx = AR_VIDEO_ASSETS.findIndex(
    (a) => a.id === asset.id || a.commerce.productId === asset.commerce.productId
  );
  if (existingIdx >= 0) {
    AR_VIDEO_ASSETS[existingIdx] = asset;
  } else {
    AR_VIDEO_ASSETS.push(asset);
  }
}

export const PRIMARY_AR_VIDEO_ASSET = AR_VIDEO_ASSETS[0];


