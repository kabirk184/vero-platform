"use client";

import React from "react";
import Link from "next/link";
import type { Product } from "@/catalog/types";
import { ProductVisual } from "./product-visual";

interface CompleteTheSpaceProps {
  products: Product[];
}

export const CompleteTheSpace: React.FC<CompleteTheSpaceProps> = ({ products }) => {
  if (products.length === 0) return null;

  return (
    <section className="pt-16 mt-16 border-t border-[#E8E3DA]/10 space-y-8">
      <div className="space-y-2">
        <span className="text-[0.625rem] tracking-[0.25em] font-mono uppercase text-[#96674C]">
          COMPLETE THE SPACE
        </span>
        <p className="font-serif text-3xl font-light text-[#E8E3DA]">
          Pieces that share material language.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
        {products.map((product) => (
          <Link key={product.id} href={`/products/${product.id}`} className="group space-y-3">
            <div className="relative aspect-[4/5] border border-[#E8E3DA]/10 overflow-hidden">
              <ProductVisual product={product} className="absolute inset-0" />
            </div>
            <h4 className="font-serif text-xl font-light text-[#E8E3DA] group-hover:text-white transition-colors">
              {product.name}
            </h4>
            <p className="text-[0.625rem] tracking-[0.2em] font-mono uppercase text-[#8C8B88]">
              {product.material ?? product.color ?? product.family}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
};
