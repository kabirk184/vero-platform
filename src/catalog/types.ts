export type ProductCollectionKind = "vero" | "demo" | "retail";

export type ProductFamily = "furniture" | "lighting" | "decor" | "wall" | "floor";

export type ProductCategory =
  | "sofa"
  | "lounge-chair"
  | "dining-chair"
  | "dining-table"
  | "coffee-table"
  | "side-table"
  | "bed"
  | "storage"
  | "floor-lamp"
  | "table-lamp"
  | "pendant"
  | "ceiling-light"
  | "rug"
  | "mirror"
  | "plant"
  | "object"
  | "paint"
  | "wall-finish"
  | "panel"
  | "wallpaper"
  | "wood-floor"
  | "stone-floor"
  | "tile"
  | "carpet"
  | "material";

export type VariantKind = "color" | "material" | "finish" | "size";

export interface ProductDimensions {
  width: number;
  height: number;
  depth: number;
}

export interface ProductVariant {
  id: string;
  kind: VariantKind;
  name: string;
  color?: string;
  fabricId?: string;
  frameId?: string;
  veroMaterialId?: string;
}

export interface Retailer {
  id: string;
  name: string;
  logo?: string;
  website?: string;
}

export interface Brand {
  id: string;
  name: string;
  retailerId?: string;
}

/**
 * Future commerce fields — no checkout in Part 5.
 * Kept on the type so affiliate feeds can attach later without UI rewrites.
 */
export interface CommerceHint {
  affiliateEnabled?: boolean;
  availability?: "unknown" | "in-stock" | "unavailable";
}

export interface Product {
  id: string;
  name: string;
  brandId?: string;
  retailerId?: string;
  collection: ProductCollectionKind;
  family: ProductFamily;
  category: ProductCategory;
  description?: string;
  images: string[];
  thumbnail?: string;
  model3D?: string;
  dimensions?: ProductDimensions;
  material?: string;
  color?: string;
  finish?: string;
  colorCode?: string;
  price?: number;
  currency?: string;
  productUrl?: string;
  arEnabled: boolean;
  studioType?: string;
  veroMaterialId?: string;
  compatibleSurfaces?: string[];
  variants?: ProductVariant[];
  defaultVariantId?: string;
  completesWith?: string[];
  commerce?: CommerceHint;
  metadata?: Record<string, unknown>;
}

export interface ProductCapabilities {
  canStudio: boolean;
  canAR: boolean;
  canViewProduct: boolean;
  hasExternalModel: boolean;
  isPaint: boolean;
  isFloor: boolean;
  isFurnitureLike: boolean;
  isDemo: boolean;
  isVeroCollection: boolean;
  spatialPreviewOnly: boolean;
}

export interface CatalogQuery {
  search?: string;
  family?: ProductFamily | "all";
  collection?: ProductCollectionKind | "all";
  brandId?: string;
  material?: string;
  color?: string;
  arReady?: boolean;
  studioReady?: boolean;
  hasPrice?: boolean;
}
