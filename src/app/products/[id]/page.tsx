"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { ProductVisual } from "@/components/catalog/product-visual";
import { CompleteTheSpace } from "@/components/catalog/complete-the-space";
import { getProduct, getBrand, getRetailer, getProductCapabilities, formatPrice, formatDimensions } from "@/catalog";
import { completeTheSpace } from "@/catalog";
import type { Product, ProductVariant } from "@/catalog/types";
import { toggleSavedProduct, isProductSaved, recordProductView } from "@/lib/collection-store";
import { useSpatialExperience } from "@/components/experience/spatial-experience";
import { useCart } from "@/context/cart-context";
import { getARVideoAssetByProductId } from "@/types/ar-video";
import { useModelViewerScript } from "@/components/ar-video/use-model-viewer-script";
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Layers,
  Scan,
  Camera,
  ShoppingBag,
  Check,
  RotateCw,
  Box,
} from "lucide-react";

// ─── Variant Swatch ────────────────────────────────────────────────────────────
function VariantSwatch({
  variant,
  selected,
  onClick,
}: {
  variant: ProductVariant;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={variant.name}
      className={`relative flex flex-col items-center gap-1.5 cursor-pointer transition-all group`}
      aria-pressed={selected}
    >
      <span
        className={`w-8 h-8 border-2 transition-all ${
          selected ? "border-[#E8E3DA]" : "border-transparent hover:border-[#E8E3DA]/40"
        }`}
        style={{ background: variant.color ?? "#c2baa9" }}
      />
      <span
        className={`text-[0.5rem] tracking-[0.2em] font-mono uppercase transition-colors ${
          selected ? "text-[#E8E3DA]" : "text-[#8C8B88]"
        }`}
      >
        {variant.name.split(" ")[0]}
      </span>
    </button>
  );
}

// ─── Detail Row ────────────────────────────────────────────────────────────────
function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-8 py-3 border-b border-[#E8E3DA]/10">
      <span className="text-[0.625rem] tracking-[0.22em] font-mono uppercase text-[#8C8B88] shrink-0">
        {label}
      </span>
      <span className="text-sm text-[#D1C5B1] text-right">{value}</span>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";

  const [product, setProduct] = useState<Product | null | "notfound">(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(undefined);
  const [isSaved, setIsSaved] = useState(false);
  const [saveFlash, setSaveFlash] = useState(false);

  const { openStudio, openAR } = useSpatialExperience();
  const { addItem, items } = useCart();
  const { isLoaded: isScriptLoaded } = useModelViewerScript();

  const [activeViewMode, setActiveViewMode] = useState<"3D" | "PHOTO">("3D");
  const [addedFlash, setAddedFlash] = useState(false);

  useEffect(() => {
    if (!id) return;
    const found = getProduct(id);
    if (!found) {
      setProduct("notfound");
      return;
    }
    setProduct(found);
    setSelectedVariantId(found.defaultVariantId);
    setRelated(completeTheSpace(found, 3));
    setIsSaved(isProductSaved(id));
    recordProductView(id);
  }, [id]);

  const arVideoAsset = product && product !== "notfound" ? getARVideoAssetByProductId(product.id) : undefined;
  const isInCart = product && product !== "notfound" ? items.some((i) => i.productId === product.id) : false;

  const handleSave = () => {
    if (!product || product === "notfound") return;
    const nowSaved = toggleSavedProduct(product.id);
    setIsSaved(nowSaved);
    setSaveFlash(true);
    setTimeout(() => setSaveFlash(false), 1400);
  };

  const handleAddToCart = () => {
    if (!product || product === "notfound" || product.price === undefined) return;
    addItem({
      productId: product.id,
      arAssetId: arVideoAsset ? arVideoAsset.id : product.id,
      name: product.name,
      price: product.price,
      currency: product.currency ?? "PKR",
      thumbnail: product.images?.[0] ?? "/images/placeholder-furniture.svg",
      glbUrl: arVideoAsset ? arVideoAsset.glbUrl : "",
      usdzUrl: arVideoAsset?.usdzUrl ? arVideoAsset.usdzUrl : "",
      category: product.category,
      collection: product.collection,
      material: product.material,
    });
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 2000);
  };

  const handleAddToStudio = () => {
    if (!product || product === "notfound") return;
    openStudio({ productId: product.id, variantId: selectedVariantId });
  };

  const handleViewInSpace = () => {
    if (!product || product === "notfound") return;
    openAR({ productId: product.id, variantId: selectedVariantId });
  };

  // ── loading / not found ────────────────────────────────────────────────────
  if (product === null) {
    return (
      <div className="min-h-screen bg-[#07080E] text-[#E8E3DA] flex items-center justify-center">
        <span className="text-[0.625rem] tracking-[0.28em] font-mono uppercase text-[#8C8B88] animate-pulse">
          LOADING
        </span>
      </div>
    );
  }

  if (product === "notfound") {
    return (
      <div className="min-h-screen bg-[#07080E] text-[#E8E3DA] flex flex-col">
        <Navigation />
        <main className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-6">
          <span className="text-[0.625rem] tracking-[0.28em] font-mono uppercase text-[#96674C]">
            NOT FOUND
          </span>
          <p className="font-serif text-3xl font-light">This piece has left the collection.</p>
          <Link
            href="/products"
            className="text-[0.6875rem] tracking-[0.22em] font-mono uppercase text-[#8C8B88] hover:text-[#E8E3DA] transition-colors"
          >
            ← BACK TO CATALOG
          </Link>
        </main>
      </div>
    );
  }

  const caps = getProductCapabilities(product);
  const brand = getBrand(product.brandId);
  const retailer = getRetailer(product.retailerId);
  const price = formatPrice(product);
  const dims = formatDimensions(product);
  const sourceLabel = retailer?.name ?? brand?.name ?? null;

  // Active variant for material context
  const activeVariant =
    product.variants?.find((v) => v.id === selectedVariantId) ??
    product.variants?.[0];

  // Group variants by kind
  const fabricVariants = product.variants?.filter((v) => v.kind === "color") ?? [];
  const frameVariants = product.variants?.filter((v) => v.kind === "material") ?? [];
  const finishVariants = product.variants?.filter((v) => v.kind === "finish") ?? [];
  const sizeVariants = product.variants?.filter((v) => v.kind === "size") ?? [];

  const hasVariants = product.variants && product.variants.length > 0;

  return (
    <div className="min-h-screen bg-[#07080E] text-[#E8E3DA]">
      <Navigation />

      {/* ── Breadcrumb ─────────────────────────────────────────────────────── */}
      <div className="pt-28 md:pt-36 px-6 md:px-12 max-w-7xl mx-auto">
        <nav className="flex items-center gap-3 text-[0.5625rem] tracking-[0.22em] font-mono uppercase text-[#8C8B88]">
          <Link href="/products" className="hover:text-[#D1C5B1] transition-colors">
            CATALOG
          </Link>
          <span className="opacity-30">/</span>
          <span className="text-[#96674C]">{product.family.toUpperCase()}</span>
          <span className="opacity-30">/</span>
          <span className="text-[#D1C5B1] truncate max-w-[160px]">{product.name.toUpperCase()}</span>
        </nav>
      </div>

      {/* ── Main Grid ─────────────────────────────────────────────────────── */}
      <main className="px-6 md:px-12 pt-12 pb-24 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-12">

          {/* ── LEFT: Visual ─────────────────────────────────────────────── */}
          <div className="space-y-4">
            {/* Primary Visual / 3D Canvas */}
            <div className="relative aspect-[4/5] border border-[#E8E3DA]/10 overflow-hidden bg-[#0B0C10]">
              {arVideoAsset && activeViewMode === "3D" && isScriptLoaded ? (
                <div className="w-full h-full relative flex items-center justify-center">
                  <model-viewer
                    src={arVideoAsset.glbUrl}
                    ios-src={arVideoAsset.usdzUrl}
                    alt={product.name}
                    auto-rotate
                    rotation-per-second="18deg"
                    camera-controls
                    touch-action="pan-y"
                    shadow-intensity="1.2"
                    exposure="1.0"
                    loading="eager"
                    reveal="auto"
                    style={{
                      width: "100%",
                      height: "100%",
                      backgroundColor: "transparent",
                    }}
                  />
                  <div className="absolute bottom-4 left-4 z-10 pointer-events-none">
                    <span className="text-[0.5625rem] font-mono tracking-widest text-[#8C8B88] bg-black/60 px-2 py-1 border border-white/10">
                      INTERACTIVE 3D · DRAG TO ROTATE
                    </span>
                  </div>
                </div>
              ) : (
                <ProductVisual
                  product={
                    activeVariant?.color
                      ? {
                          ...product,
                          variants: product.variants?.map((v) =>
                            v.id === selectedVariantId ? { ...v } : v
                          ),
                          defaultVariantId: selectedVariantId,
                        }
                      : product
                  }
                  className="absolute inset-0"
                />
              )}

              {/* View Switcher Controls if 3D Asset Available */}
              {arVideoAsset && (
                <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-[#07080E]/90 border border-white/15 p-1">
                  <button
                    onClick={() => setActiveViewMode("3D")}
                    className={`px-2.5 py-1 text-[0.5625rem] font-mono tracking-widest uppercase transition-all cursor-pointer ${
                      activeViewMode === "3D"
                        ? "bg-[#E8E3DA] text-[#07080E] font-bold"
                        : "text-[#8C8B88] hover:text-[#E8E3DA]"
                    }`}
                  >
                    3D VIEW
                  </button>
                  <button
                    onClick={() => setActiveViewMode("PHOTO")}
                    className={`px-2.5 py-1 text-[0.5625rem] font-mono tracking-widest uppercase transition-all cursor-pointer ${
                      activeViewMode === "PHOTO"
                        ? "bg-[#E8E3DA] text-[#07080E] font-bold"
                        : "text-[#8C8B88] hover:text-[#E8E3DA]"
                    }`}
                  >
                    PHOTO
                  </button>
                </div>
              )}

              {/* Collection badge */}
              <div className="absolute top-4 left-4 z-10 pointer-events-none">
                {caps.isDemo ? (
                  <span className="text-[0.5625rem] tracking-[0.22em] font-mono uppercase text-[#D1C5B1] border border-[#E8E3DA]/20 bg-[#07080E]/80 px-2 py-1">
                    DEMO PRODUCT
                  </span>
                ) : arVideoAsset ? (
                  <span className="text-[0.5625rem] tracking-[0.22em] font-mono uppercase text-emerald-400 border border-emerald-500/30 bg-[#07080E]/80 px-2 py-1">
                    LIVE AR VIDEO READY
                  </span>
                ) : caps.isVeroCollection ? (
                  <span className="text-[0.5625rem] tracking-[0.22em] font-mono uppercase text-[#8C8B88]">
                    VÉRO COLLECTION
                  </span>
                ) : (
                  <span className="text-[0.5625rem] tracking-[0.22em] font-mono uppercase text-[#96674C]">
                    REAL PRODUCTS
                  </span>
                )}
              </div>

              {/* AR / Studio badge overlay */}
              <div className="absolute bottom-4 right-4 flex flex-col items-end gap-1.5 pointer-events-none">
                {arVideoAsset ? (
                  <span className="text-[0.5rem] tracking-[0.2em] font-mono uppercase bg-[#07080E]/80 border border-emerald-500/40 text-emerald-400 px-2 py-0.5">
                    GENUINE CAMERA AR
                  </span>
                ) : caps.canAR ? (
                  <span className="text-[0.5rem] tracking-[0.2em] font-mono uppercase bg-[#07080E]/80 border border-[#96674C]/40 text-[#96674C] px-2 py-0.5">
                    AR READY
                  </span>
                ) : null}
                {caps.canStudio && (
                  <span className="text-[0.5rem] tracking-[0.2em] font-mono uppercase bg-[#07080E]/80 border border-[#E8E3DA]/15 text-[#8C8B88] px-2 py-0.5">
                    3D READY
                  </span>
                )}
              </div>
            </div>

            {/* Spatial preview note */}
            {arVideoAsset ? (
              <p className="text-[0.5625rem] tracking-[0.18em] font-mono text-[#8C8B88] leading-relaxed">
                GENUINE 3D ASSET · Connected to official Google model-viewer live-camera AR pipeline (sofa.glb / Sofa.usdz).
              </p>
            ) : caps.spatialPreviewOnly ? (
              <p className="text-[0.5625rem] tracking-[0.18em] font-mono text-[#8C8B88] leading-relaxed">
                SPATIAL STUDIO PREVIEW — Architectural mesh calibrated from official dimensions.
              </p>
            ) : null}
          </div>

          {/* ── RIGHT: Info + Actions ─────────────────────────────────────── */}
          <div className="flex flex-col space-y-8 lg:pt-2">

            {/* Source label */}
            {sourceLabel && (
              <p className="text-[0.625rem] tracking-[0.28em] font-mono uppercase text-[#8C8B88]">
                {sourceLabel}
              </p>
            )}

            {/* Name */}
            <div className="space-y-2">
              <h1 className="font-serif text-4xl sm:text-5xl font-light leading-[1.05] text-[#E8E3DA]">
                {product.name}
              </h1>
              {price && (
                <p className="font-mono text-xl text-[#D1C5B1]">{price}</p>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="text-sm text-[#8C8B88] leading-relaxed tracking-wide max-w-md">
                {product.description}
              </p>
            )}

            {/* ── Primary Actions: View in AR + Add to Cart ──────────────── */}
            <div className="space-y-3 pt-2">
              {arVideoAsset ? (
                <Link
                  id="product-launch-ar-video"
                  href={`/ar-video?product=${product.id}`}
                  className="w-full py-4 bg-[#E8E3DA] text-[#07080E] text-[0.6875rem] tracking-[0.28em] font-mono uppercase font-semibold hover:bg-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <Camera className="w-4 h-4" />
                  <span>PLACE IN YOUR SPACE (AR VIDEO) →</span>
                </Link>
              ) : caps.canAR ? (
                <button
                  id="product-view-in-space"
                  type="button"
                  onClick={handleViewInSpace}
                  className="w-full py-4 bg-[#E8E3DA] text-[#07080E] text-[0.6875rem] tracking-[0.28em] font-mono uppercase font-medium hover:bg-white transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Scan className="w-4 h-4" />
                  <span>VIEW IN MY SPACE →</span>
                </button>
              ) : null}

              {/* Add to Cart Button */}
              {product.price !== undefined && (
                <button
                  id="product-add-to-cart"
                  type="button"
                  onClick={handleAddToCart}
                  className={`w-full py-3.5 border text-[0.6875rem] tracking-[0.28em] font-mono uppercase transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    addedFlash
                      ? "bg-emerald-400 border-emerald-400 text-[#07080E] font-bold"
                      : "bg-white/[0.04] hover:bg-white/[0.08] border-[#E8E3DA]/30 hover:border-[#E8E3DA] text-[#E8E3DA]"
                  }`}
                >
                  {addedFlash ? (
                    <>
                      <Check className="w-4 h-4 text-[#07080E]" />
                      <span>ADDED TO CART COMMISSION</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4 text-[#96674C]" />
                      <span>{isInCart ? "ADD ANOTHER PIECE TO CART" : "ADD TO CART"}</span>
                    </>
                  )}
                </button>
              )}

              {caps.canStudio && (
                <button
                  id="product-add-to-studio"
                  type="button"
                  onClick={handleAddToStudio}
                  className="w-full py-3 bg-white/[0.02] hover:bg-white/[0.05] border border-white/10 hover:border-white/20 text-[0.625rem] tracking-[0.24em] font-mono uppercase text-[#8C8B88] hover:text-[#D1C5B1] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>ADD TO STUDIO →</span>
                </button>
              )}

              {!arVideoAsset && !caps.canAR && !caps.canStudio && (
                <p className="py-3 text-[0.625rem] tracking-[0.22em] font-mono uppercase text-[#8C8B88] text-center border border-[#E8E3DA]/10">
                  AR MODEL COMING SOON
                </p>
              )}
            </div>

            {/* ── Secondary Actions ─────────────────────────────────────── */}
            <div className="flex items-center gap-6 pt-1">
              <button
                id="product-save"
                type="button"
                onClick={handleSave}
                className={`flex items-center gap-2 text-[0.625rem] tracking-[0.22em] font-mono uppercase cursor-pointer transition-colors ${
                  isSaved ? "text-[#96674C]" : "text-[#8C8B88] hover:text-[#D1C5B1]"
                } ${saveFlash ? "opacity-60" : ""}`}
              >
                {isSaved ? (
                  <BookmarkCheck className="w-4 h-4" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
                <span>{isSaved ? "SAVED" : "SAVE"}</span>
              </button>

              {caps.canViewProduct && product.productUrl && (
                <a
                  id="product-external-link"
                  href={product.productUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-[0.625rem] tracking-[0.22em] font-mono uppercase text-[#8C8B88] hover:text-[#D1C5B1] transition-colors"
                >
                  <ArrowUpRight className="w-4 h-4" />
                  <span>VIEW PRODUCT</span>
                </a>
              )}
            </div>

            {/* ── Variants ─────────────────────────────────────────────── */}
            {hasVariants && (
              <div className="space-y-6 pt-4 border-t border-[#E8E3DA]/10">
                {fabricVariants.length > 0 && (
                  <div className="space-y-2.5">
                    <span className="text-[0.5625rem] tracking-[0.22em] font-mono uppercase text-[#8C8B88]">
                      COLOUR
                    </span>
                    <div className="flex flex-wrap gap-4">
                      {fabricVariants.map((v) => (
                        <VariantSwatch
                          key={v.id}
                          variant={v}
                          selected={selectedVariantId === v.id}
                          onClick={() => setSelectedVariantId(v.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {frameVariants.length > 0 && (
                  <div className="space-y-2.5">
                    <span className="text-[0.5625rem] tracking-[0.22em] font-mono uppercase text-[#8C8B88]">
                      MATERIAL
                    </span>
                    <div className="flex flex-wrap gap-4">
                      {frameVariants.map((v) => (
                        <VariantSwatch
                          key={v.id}
                          variant={v}
                          selected={selectedVariantId === v.id}
                          onClick={() => setSelectedVariantId(v.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {finishVariants.length > 0 && (
                  <div className="space-y-2.5">
                    <span className="text-[0.5625rem] tracking-[0.22em] font-mono uppercase text-[#8C8B88]">
                      FINISH
                    </span>
                    <div className="flex flex-wrap gap-4">
                      {finishVariants.map((v) => (
                        <VariantSwatch
                          key={v.id}
                          variant={v}
                          selected={selectedVariantId === v.id}
                          onClick={() => setSelectedVariantId(v.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {sizeVariants.length > 0 && (
                  <div className="space-y-2.5">
                    <span className="text-[0.5625rem] tracking-[0.22em] font-mono uppercase text-[#8C8B88]">
                      SIZE
                    </span>
                    <div className="flex flex-wrap gap-3">
                      {sizeVariants.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariantId(v.id)}
                          className={`px-4 py-2 text-[0.5625rem] tracking-[0.2em] font-mono uppercase border transition-all cursor-pointer ${
                            selectedVariantId === v.id
                              ? "border-[#E8E3DA] text-[#E8E3DA] bg-white/[0.04]"
                              : "border-[#E8E3DA]/15 text-[#8C8B88] hover:text-[#E8E3DA]"
                          }`}
                        >
                          {v.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── Details ──────────────────────────────────────────────── */}
            <div className="space-y-0 pt-4 border-t border-[#E8E3DA]/10">
              {product.material && <DetailRow label="MATERIAL" value={product.material} />}
              {product.color && <DetailRow label="COLOUR" value={product.color} />}
              {product.finish && <DetailRow label="FINISH" value={product.finish} />}
              {dims && <DetailRow label="DIMENSIONS" value={dims} />}
              {product.colorCode && <DetailRow label="COLOUR CODE" value={product.colorCode} />}
              {product.currency && price && <DetailRow label="PRICE" value={price} />}
              <DetailRow
                label="CATEGORY"
                value={product.category.replace(/-/g, " ").toUpperCase()}
              />
              {product.compatibleSurfaces && product.compatibleSurfaces.length > 0 && (
                <DetailRow
                  label="APPLIES TO"
                  value={product.compatibleSurfaces.join(", ").toUpperCase()}
                />
              )}
            </div>

            {/* Paint wall context */}
            {caps.isPaint && caps.canAR && (
              <div className="p-4 border border-[#E8E3DA]/10 bg-white/[0.02] space-y-2">
                <span className="text-[0.5625rem] tracking-[0.22em] font-mono uppercase text-[#96674C]">
                  WALL TREATMENT
                </span>
                <p className="text-xs text-[#8C8B88] leading-relaxed">
                  This finish connects to VÉRO&apos;s wall system. Use{" "}
                  <strong className="text-[#D1C5B1]">View in My Space</strong> to apply it
                  to your walls in AR, or{" "}
                  <strong className="text-[#D1C5B1]">Add to Studio</strong> to apply it to
                  a scene.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ── Complete the Space ──────────────────────────────────────────── */}
        {related.length > 0 && <CompleteTheSpace products={related} />}

        {/* ── Back link ──────────────────────────────────────────────────── */}
        <div className="mt-20">
          <Link
            href="/products"
            className="text-[0.6875rem] tracking-[0.22em] font-mono uppercase text-[#8C8B88] hover:text-[#E8E3DA] transition-colors"
          >
            ← BACK TO CATALOG
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
