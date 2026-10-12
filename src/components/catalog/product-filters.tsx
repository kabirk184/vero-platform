"use client";

import React from "react";
import type { CatalogQuery, ProductFamily } from "@/catalog/types";

interface ProductFiltersProps {
  query: CatalogQuery;
  onChange: (next: CatalogQuery) => void;
}

const FAMILIES: { id: CatalogQuery["family"]; label: string }[] = [
  { id: "all", label: "ALL" },
  { id: "furniture", label: "FURNITURE" },
  { id: "lighting", label: "LIGHTING" },
  { id: "wall", label: "PAINT" },
  { id: "floor", label: "MATERIALS" },
  { id: "decor", label: "DECOR" },
];

export const ProductFilters: React.FC<ProductFiltersProps> = ({ query, onChange }) => {
  return (
    <div className="space-y-8">
      <div className="relative">
        <label className="sr-only" htmlFor="product-search">
          Search products
        </label>
        <input
          id="product-search"
          type="search"
          value={query.search ?? ""}
          onChange={(e) => onChange({ ...query, search: e.target.value })}
          placeholder="SEARCH PRODUCTS"
          className="w-full bg-transparent border-b border-[#E8E3DA]/20 py-3 text-sm tracking-[0.18em] uppercase text-[#E8E3DA] placeholder:text-[#8C8B88]/70 focus:outline-none focus:border-[#E8E3DA] transition-colors"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {FAMILIES.map((family) => (
          <button
            key={family.id}
            type="button"
            onClick={() => onChange({ ...query, family: family.id as ProductFamily | "all" })}
            className={`px-4 py-2 text-[0.625rem] tracking-[0.22em] font-mono uppercase border transition-all cursor-pointer ${
              (query.family ?? "all") === family.id
                ? "border-[#E8E3DA] text-[#E8E3DA] bg-white/[0.04]"
                : "border-[#E8E3DA]/15 text-[#8C8B88] hover:text-[#E8E3DA]"
            }`}
          >
            {family.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-6 text-[0.625rem] tracking-[0.2em] font-mono uppercase">
        <button
          type="button"
          onClick={() =>
            onChange({
              ...query,
              collection: query.collection === "vero" ? "all" : "vero",
            })
          }
          className={`cursor-pointer ${query.collection === "vero" ? "text-[#E8E3DA]" : "text-[#8C8B88] hover:text-[#D1C5B1]"}`}
        >
          VÉRO COLLECTION
        </button>
        <button
          type="button"
          onClick={() =>
            onChange({
              ...query,
              collection: query.collection === "demo" ? "all" : "demo",
            })
          }
          className={`cursor-pointer ${query.collection === "demo" ? "text-[#E8E3DA]" : "text-[#8C8B88] hover:text-[#D1C5B1]"}`}
        >
          REAL PRODUCTS
        </button>
        <button
          type="button"
          onClick={() => onChange({ ...query, arReady: !query.arReady })}
          className={`cursor-pointer ${query.arReady ? "text-[#E8E3DA]" : "text-[#8C8B88] hover:text-[#D1C5B1]"}`}
        >
          AR READY
        </button>
        <button
          type="button"
          onClick={() => onChange({ ...query, studioReady: !query.studioReady })}
          className={`cursor-pointer ${query.studioReady ? "text-[#E8E3DA]" : "text-[#8C8B88] hover:text-[#D1C5B1]"}`}
        >
          3D READY
        </button>
      </div>
    </div>
  );
};
