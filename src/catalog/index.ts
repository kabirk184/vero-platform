export type { Product, Retailer, Brand, CatalogQuery, ProductFamily } from "./types";
export { listProducts, getProduct, queryProducts, getProductsByIds, setCatalogSource } from "./source";
export { getBrand } from "./brands";
export { getRetailer } from "./retailers";
export { getProductCapabilities, formatPrice, formatDimensions, variantSummary } from "./capabilities";
export { completeTheSpace, productForStudioType, productForMaterial } from "./recommend";
export { productToPlacedFurniture, resolveVariants } from "./spatial-bridge";
export type { SpatialIntent } from "./spatial-bridge";
