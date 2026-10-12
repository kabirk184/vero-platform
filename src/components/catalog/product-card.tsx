"use client";

import React from "react";
import Link from "next/link";
import type { Product } from "@/catalog/types";
import { getBrand, getRetailer, getProductCapabilities, formatPrice, variantSummary } from "@/catalog";
import { ProductVisual } from "./product-visual";

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const caps = getProductCapabilities(product);
  const brand = getBrand(product.brandId);
  const retailer = getRetailer(product.retailerId);
  const price = formatPrice(product);
  const summary = variantSummary(product);
  const sourceLabel = retailer?.name ?? brand?.name;

  return (
    <article className="group flex flex-col">
      <Link href={`/products/${product.id}`} className="block">
        <div className="relative aspect-[4/5] border border-[#E8E3DA]/10 overflow-hidden">
          <ProductVisual product={product} className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.02]" />
          {caps.isDemo && (
            <span className="absolute top-4 left-4 text-[0.5625rem] tracking-[0.22em] font-mono uppercase text-[#D1C5B1] border border-[#E8E3DA]/20 bg-[#07080E]/70 px-2 py-1">
              DEMO PRODUCT
            </span>
          )}
          {caps.isVeroCollection && (
            <span className="absolute top-4 left-4 text-[0.5625rem] tracking-[0.22em] font-mono uppercase text-[#8C8B88]">
              VÉRO COLLECTION
            </span>
          )}
        </div>
      </Link>

      <div className="pt-5 space-y-2 flex-1 flex flex-col">
        <h3 className="font-serif text-2xl font-light text-[#E8E3DA] leading-tight">
          <Link href={`/products/${product.id}`} className="hover:text-white transition-colors">
            {product.name}
          </Link>
        </h3>
        {sourceLabel && (
          <p className="text-[0.625rem] tracking-[0.22em] font-mono uppercase text-[#8C8B88]">
            {sourceLabel}
          </p>
        )}
        {summary && (
          <p className="text-[0.625rem] tracking-[0.18em] font-mono uppercase text-[#9F887E]">
            {summary}
          </p>
        )}
        {price && <p className="text-sm font-mono text-[#D1C5B1] pt-1">{price}</p>}

        <div className="pt-4 mt-auto flex flex-col gap-2">
          <Link
            href={`/products/${product.id}`}
            className="text-[0.6875rem] tracking-[0.22em] font-sans uppercase text-[#E8E3DA] hover:text-white transition-colors"
          >
            VIEW PRODUCT →
          </Link>
        </div>
      </div>
    </article>
  );
};
