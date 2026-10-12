"use client";

import React, { useMemo, useState } from "react";
import { queryProducts } from "@/catalog";
import type { CatalogQuery } from "@/catalog/types";
import { ProductCard } from "@/components/catalog/product-card";
import { ProductFilters } from "@/components/catalog/product-filters";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";

export default function ProductsPage() {
  const [query, setQuery] = useState<CatalogQuery>({ family: "all", collection: "all" });
  const products = useMemo(() => queryProducts(query), [query]);

  const veroCount = products.filter((p) => p.collection === "vero").length;
  const realCount = products.filter((p) => p.collection !== "vero").length;

  return (
    <div className="min-h-screen bg-[#07080E] text-[#E8E3DA]">
      <Navigation />
      <section className="pt-32 md:pt-40 pb-24 px-6 md:px-12">
        <div className="max-w-7xl mx-auto space-y-16">
          <header className="max-w-3xl space-y-6">
            <span className="text-[0.625rem] tracking-[0.28em] font-mono uppercase text-[#96674C]">
              CATALOG / SPATIAL OBJECTS
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-light leading-[1.05]">
              Real materials.
              <br />
              Real objects.
              <br />
              Designed for your space.
            </h1>
            <p className="text-sm text-[#8C8B88] tracking-wide leading-relaxed max-w-xl">
              Discover pieces from the VÉRO Collection, then place them in Spatial Studio or your physical room. Retailer listings appear only when officially provided.
            </p>
          </header>

          <ProductFilters query={query} onChange={setQuery} />

          <div className="flex items-end justify-between hairline-b pb-4">
            <p className="text-[0.625rem] tracking-[0.22em] font-mono uppercase text-[#8C8B88]">
              {veroCount} COLLECTION · {realCount} REAL / DEMO
            </p>
          </div>

          {products.length === 0 ? (
            <p className="text-sm text-[#8C8B88] tracking-wide py-20">
              No pieces match this search. Try a material, a color, or a category.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-20">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
}
