"use client";

import React from "react";
import Link from "next/link";
import { ARVideoAsset } from "@/types/ar-video";
import { ARCapabilities } from "./use-ar-capabilities";
import { useCart } from "@/context/cart-context";
import {
  ShieldCheck,
  Scale,
  Sparkles,
  ShoppingBag,
  ExternalLink,
  Layers,
  ChevronRight,
  Info,
  Check,
} from "lucide-react";

interface CommerceDeckProps {
  asset: ARVideoAsset;
  capabilities: ARCapabilities;
}

export const CommerceDeck: React.FC<CommerceDeckProps> = ({ asset, capabilities }) => {
  const { commerce, dimensions, verification } = asset;
  const { addItem, items } = useCart();
  const [addedFlash, setAddedFlash] = React.useState(false);

  const isInCart = items.some((i) => i.productId === commerce.productId);

  const handleAddToCart = () => {
    if (!commerce.availableForPurchase || commerce.price === null) return;
    addItem({
      productId: commerce.productId,
      arAssetId: asset.id,
      name: asset.name,
      price: commerce.price,
      currency: commerce.currency,
      thumbnail: asset.thumbnail || "/images/placeholder-furniture.svg",
      glbUrl: asset.glbUrl,
      usdzUrl: asset.usdzUrl || "",
      category: asset.category,
      collection: asset.collection,
      material: asset.materialDescription,
    });
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Product Architecture Card */}
      <div className="bg-[#0B0C10] border border-white/10 p-6 md:p-8 space-y-6">
        {/* Header Badges */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="space-y-1">
            <span className="text-[0.625rem] font-mono tracking-[0.3em] uppercase text-[#96674C] block">
              {asset.subtitle}
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif text-[#E8E3DA] font-light tracking-wide">
              {asset.name}
            </h2>
          </div>
          <span className="px-3 py-1 text-[0.625rem] font-mono tracking-[0.24em] uppercase border border-white/15 bg-white/5 text-[#D1C5B1]">
            {asset.collection}
          </span>
        </div>

        {/* Pricing / Commerce Availability Module (Honest fixed PKR 19,000 catalog valuation) */}
        <div className="p-4 bg-[#07080E] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[0.5625rem] font-mono tracking-[0.24em] uppercase text-[#8C8B88] block">
              ACQUISITION VALUATION
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl sm:text-2xl font-serif text-[#E8E3DA] font-light">
                {commerce.price !== null
                  ? `${commerce.currency} ${commerce.price.toLocaleString()}`
                  : "PKR 19,000"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 text-[0.625rem] font-mono tracking-[0.22em] uppercase border ${
                commerce.availableForPurchase
                  ? "border-emerald-500/40 text-emerald-400 bg-emerald-950/20"
                  : "border-amber-500/40 text-amber-300 bg-amber-950/20"
              }`}
            >
              {commerce.stockStatus === "coming_soon" ? "COMING SOON" : "AVAILABLE TO COMMISSION"}
            </span>
          </div>
        </div>

        {/* Action Buttons: Add to Cart & View Product Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            onClick={handleAddToCart}
            disabled={!commerce.availableForPurchase}
            className={`py-3.5 px-4 text-xs font-mono tracking-[0.24em] uppercase transition-all duration-300 flex items-center justify-center gap-2 border cursor-pointer ${
              addedFlash
                ? "bg-emerald-400 border-emerald-400 text-[#07080E]"
                : commerce.availableForPurchase
                ? "bg-[#E8E3DA] text-[#07080E] hover:bg-white hover:border-white shadow-lg active:scale-98"
                : "bg-white/[0.02] border-white/10 text-[#8C8B88] cursor-not-allowed opacity-75"
            }`}
          >
            {addedFlash ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#07080E]" />
                <span>ADDED TO CART</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{isInCart ? "ADD ANOTHER PIECE" : "ADD TO CART"}</span>
              </>
            )}
          </button>

          <Link
            href={`/products/${commerce.productId}`}
            className="py-3.5 px-4 text-xs font-mono tracking-[0.24em] uppercase border border-white/20 hover:border-[#E8E3DA] text-[#E8E3DA] hover:bg-white/[0.04] transition-all duration-300 flex items-center justify-center gap-2"
          >
            <span>VIEW PRODUCT DETAILS</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Architectural Narrative Description */}
        <p className="text-xs text-[#8C8B88] font-sans leading-relaxed pt-2 border-t border-white/5">
          {asset.materialDescription} Rendered at the scale embedded in the 3D asset, using{" "}
          <span className="text-[#E8E3DA] font-mono">{asset.glbUrl.split("/").pop()}</span> (Android / WebXR)
          {asset.usdzUrl ? (
            <>
              {" "}and <span className="text-[#E8E3DA] font-mono">{asset.usdzUrl.split("/").pop()}</span> (Apple AR Quick Look).
            </>
          ) : (
            <span className="text-[#8C8B88]"> (USDZ format pending for iOS Quick Look).</span>
          )}{" "}
          Physical accuracy requires on-device verification.
        </p>
      </div>

      {/* Verification & Compliance Ledger */}
      <div className="bg-[#0B0C10] border border-white/10 p-6 space-y-4">
        <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#96674C] flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-[#96674C]" />
          VERIFIED ASSET INTEGRITY LEDGER
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
          <div className="p-3 bg-[#07080E] border border-white/5 space-y-1">
            <span className="text-[0.5625rem] text-[#8C8B88] uppercase block">SOURCE AR BUNDLES</span>
            <div className="text-[#E8E3DA] text-[0.6875rem] truncate">GLB: {asset.glbUrl}</div>
            <div className="text-[#E8E3DA] text-[0.6875rem] truncate">
              USDZ: {asset.usdzUrl || "None (GLB Universal)"}
            </div>
          </div>

          <div className="p-3 bg-[#07080E] border border-white/5 space-y-1">
            <span className="text-[0.5625rem] text-[#8C8B88] uppercase block">AR SCALE &amp; FLOOR CONTACT</span>
            <div className={verification.dimensionsVerified ? "text-emerald-400 text-[0.6875rem]" : "text-amber-400/90 text-[0.6875rem]"}>
              {verification.dimensionsVerified
                ? "SCALE: Verified 1:1 Physical Dimensions"
                : "SCALE: Asset-Embedded Mesh (Unverified Physical Calibration)"}
            </div>
            <div className="text-[#8C8B88] text-[0.625rem]">SURFACE: Floor Anchored (ar-placement=&quot;floor&quot;)</div>
          </div>

          <div className="p-3 bg-[#07080E] border border-white/5 space-y-1">
            <span className="text-[0.5625rem] text-[#8C8B88] uppercase block">HARDWARE AR PROTOCOL</span>
            <div className="text-[#E8E3DA] text-[0.6875rem] uppercase">
              {capabilities.supportedPathway !== "none"
                ? `Pathway: ${capabilities.supportedPathway}`
                : "Desktop Simulation"}
            </div>
            <div className="text-[#8C8B88] text-[0.625rem]">Priority: WebXR → Scene Viewer → Quick Look</div>
          </div>

          <div className="p-3 bg-[#07080E] border border-white/5 space-y-1">
            <span className="text-[0.5625rem] text-[#8C8B88] uppercase block">COMMERCE INTEGRATION READY</span>
            <div className="text-[#E8E3DA] text-[0.6875rem]">ID: {commerce.productId}</div>
            <div className="text-[#8C8B88] text-[0.625rem]">Order &amp; Tracking pipelines decoupled</div>
          </div>
        </div>
      </div>
    </div>
  );
};
