"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getProductsByIds } from "@/catalog";
import { getRecentlyViewedIds, getSavedProductIds } from "@/lib/collection-store";
import { sourceProductsFromAR, sourceProductsFromDesign } from "@/lib/source-design";
import type { StudioDesignState } from "@/components/studio/types";
import { ProductVisual } from "@/components/catalog/product-visual";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";

export default function CollectionPage() {
  const [saved, setSaved] = useState<ReturnType<typeof getProductsByIds>>([]);
  const [viewed, setViewed] = useState<ReturnType<typeof getProductsByIds>>([]);
  const [designName, setDesignName] = useState<string | null>(null);
  const [sourced, setSourced] = useState<ReturnType<typeof sourceProductsFromDesign>>([]);
  const [arSourced, setArSourced] = useState<ReturnType<typeof sourceProductsFromAR>>([]);

  useEffect(() => {
    setSaved(getProductsByIds(getSavedProductIds()));
    setViewed(getProductsByIds(getRecentlyViewedIds()));
    try {
      const studio = localStorage.getItem("vero_saved_studio_design");
      if (studio) {
        const parsed = JSON.parse(studio) as StudioDesignState;
        if (parsed?.furniture) {
          setDesignName(parsed.designName ?? "Untitled design");
          setSourced(sourceProductsFromDesign(parsed));
        }
      }
      const ar = localStorage.getItem("vero_saved_ar_space");
      if (ar) {
        const parsed = JSON.parse(ar);
        if (Array.isArray(parsed.furniture)) {
          setArSourced(sourceProductsFromAR(parsed.furniture, parsed.wallMaterialId ?? null));
        }
      }
    } catch {
      // ignore
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#07080E] text-[#E8E3DA]">
      <Navigation />
      <section className="pt-32 md:pt-40 pb-24 px-6 md:px-12">
        <div className="max-w-7xl mx-auto space-y-24">
          <header className="max-w-2xl space-y-4">
            <span className="text-[0.625rem] tracking-[0.28em] font-mono uppercase text-[#96674C]">
              MY COLLECTION
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-light leading-[1.05]">
              Saved pieces, remembered rooms.
            </h1>
            <p className="text-sm text-[#8C8B88] tracking-wide leading-relaxed">
              After you design, source what you used. VÉRO keeps identity with the object — not only a generic sofa type.
            </p>
          </header>

          <CollectionSection title="SAVED PRODUCTS" empty="Nothing saved yet. Save a piece from the catalog.">
            {saved.map((product) => (
              <MiniCard key={product.id} id={product.id} name={product.name} product={product} />
            ))}
          </CollectionSection>

          <section className="space-y-8">
            <div className="flex items-end justify-between hairline-b pb-4">
              <h2 className="text-[0.625rem] tracking-[0.25em] font-mono uppercase text-[#D1C5B1]">
                MY DESIGNS
              </h2>
              {designName && (
                <span className="text-[0.625rem] tracking-[0.18em] font-mono uppercase text-[#8C8B88]">
                  {designName}
                </span>
              )}
            </div>
            {sourced.length === 0 && arSourced.length === 0 ? (
              <p className="text-sm text-[#8C8B88]">
                Save a Spatial Studio or AR room to see which products it contains.
              </p>
            ) : (
              <div className="space-y-10">
                {sourced.length > 0 && (
                  <div className="space-y-4">
                    <p className="text-[0.625rem] tracking-[0.2em] font-mono uppercase text-[#96674C]">
                      SPATIAL STUDIO — SOURCE THIS ROOM
                    </p>
                    <ul className="space-y-3">
                      {sourced.map((line) => (
                        <li key={`${line.role}-${line.product.id}`}>
                          <Link
                            href={`/products/${line.product.id}`}
                            className="flex items-baseline justify-between gap-4 py-3 hairline-b hover:text-white transition-colors"
                          >
                            <span className="font-serif text-xl font-light">{line.product.name}</span>
                            <span className="text-[0.5625rem] tracking-[0.18em] font-mono uppercase text-[#8C8B88]">
                              {line.role}
                              {line.instanceCount > 1 ? ` × ${line.instanceCount}` : ""}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {arSourced.length > 0 && (
                  <div className="space-y-4">
                    <p className="text-[0.625rem] tracking-[0.2em] font-mono uppercase text-[#96674C]">
                      YOUR SPACE — AR
                    </p>
                    <ul className="space-y-3">
                      {arSourced.map((line) => (
                        <li key={`ar-${line.role}-${line.product.id}`}>
                          <Link
                            href={`/products/${line.product.id}`}
                            className="flex items-baseline justify-between gap-4 py-3 hairline-b hover:text-white transition-colors"
                          >
                            <span className="font-serif text-xl font-light">{line.product.name}</span>
                            <span className="text-[0.5625rem] tracking-[0.18em] font-mono uppercase text-[#8C8B88]">
                              {line.role}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>

          <CollectionSection title="RECENTLY VIEWED" empty="Browse the catalog to begin an archive.">
            {viewed.map((product) => (
              <MiniCard key={product.id} id={product.id} name={product.name} product={product} />
            ))}
          </CollectionSection>
        </div>
      </section>
      <Footer />
    </div>
  );
}

function CollectionSection({
  title,
  empty,
  children,
}: {
  title: string;
  empty: string;
  children: React.ReactNode;
}) {
  const items = React.Children.toArray(children);
  return (
    <section className="space-y-8">
      <h2 className="text-[0.625rem] tracking-[0.25em] font-mono uppercase text-[#D1C5B1] hairline-b pb-4">
        {title}
      </h2>
      {items.length === 0 ? (
        <p className="text-sm text-[#8C8B88]">{empty}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">{children}</div>
      )}
    </section>
  );
}

function MiniCard({
  id,
  name,
  product,
}: {
  id: string;
  name: string;
  product: Parameters<typeof ProductVisual>[0]["product"];
}) {
  return (
    <Link href={`/products/${id}`} className="group space-y-3">
      <div className="relative aspect-[4/5] border border-[#E8E3DA]/10 overflow-hidden">
        <ProductVisual product={product} className="absolute inset-0" />
      </div>
      <h3 className="font-serif text-xl font-light group-hover:text-white transition-colors">{name}</h3>
    </Link>
  );
}
