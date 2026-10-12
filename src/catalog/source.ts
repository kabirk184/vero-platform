import type { CatalogQuery, Product } from "./types";
import { PRODUCT_RECORDS } from "./products";
import { normalizeProduct, validateProduct } from "./validation";

export interface CatalogSource {
  listProducts(): Product[];
  getProduct(id: string): Product | undefined;
}

function loadRecords(): Product[] {
  return PRODUCT_RECORDS.map((record) => {
    const normalized = normalizeProduct(record);
    const errors = validateProduct(normalized);
    if (errors.length > 0 && process.env.NODE_ENV !== "production") {
      console.warn(`[catalog] ${normalized.id}: ${errors.join(", ")}`);
    }
    return normalized;
  });
}

const MEMORY_PRODUCTS = loadRecords();

export const memoryCatalogSource: CatalogSource = {
  listProducts: () => MEMORY_PRODUCTS,
  getProduct: (id) => MEMORY_PRODUCTS.find((p) => p.id === id),
};

let activeSource: CatalogSource = memoryCatalogSource;

export function setCatalogSource(source: CatalogSource) {
  activeSource = source;
}

export function getCatalogSource(): CatalogSource {
  return activeSource;
}

export function listProducts(): Product[] {
  return activeSource.listProducts();
}

export function getProduct(id: string): Product | undefined {
  return activeSource.getProduct(id);
}

export function queryProducts(query: CatalogQuery = {}): Product[] {
  const search = query.search?.trim().toLowerCase();

  return listProducts().filter((product) => {
    if (query.family && query.family !== "all" && product.family !== query.family) {
      return false;
    }
    if (query.collection && query.collection !== "all" && product.collection !== query.collection) {
      return false;
    }
    if (query.brandId && product.brandId !== query.brandId) return false;
    if (query.arReady && !product.arEnabled) return false;
    if (query.studioReady && !(product.studioType || product.veroMaterialId)) return false;
    if (query.hasPrice && product.price === undefined) return false;
    if (query.material) {
      const needle = query.material.toLowerCase();
      const hay = `${product.material ?? ""} ${product.finish ?? ""}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    if (query.color) {
      const needle = query.color.toLowerCase();
      if (!(product.color ?? "").toLowerCase().includes(needle)) return false;
    }
    if (search) {
      const hay = [
        product.name,
        product.category,
        product.family,
        product.material,
        product.color,
        product.finish,
        product.description,
        product.collection,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });
}

export function getProductsByIds(ids: string[]): Product[] {
  return ids
    .map((id) => getProduct(id))
    .filter((product): product is Product => Boolean(product));
}
