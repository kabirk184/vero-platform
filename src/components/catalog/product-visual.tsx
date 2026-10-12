"use client";

import React from "react";
import type { Product } from "@/catalog/types";

import { resolveProductMedia } from "@/catalog/media-resolver";

interface ProductVisualProps {
  product: Product;
  className?: string;
  showDebugger?: boolean;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  className = "",
  showDebugger = true,
}) => {
  const [mediaState, setMediaState] = React.useState<"LOADING" | "LOADED" | "FAILED">("LOADING");
  const media = resolveProductMedia(product);

  const swatch =
    product.variants?.find((v) => v.id === product.defaultVariantId)?.color ??
    product.variants?.find((v) => v.color)?.color ??
    "#c2baa9";

  const frameColor =
    product.variants?.find((v) => v.frameId && v.color)?.color ?? "#423023";

  // WALL / FLOOR — flat material swatch
  if (media.isMaterialOnly) {
    const isFloor = product.family === "floor";
    return (
      <div className={`relative overflow-hidden bg-[#111216] ${className}`}>
        <div className="absolute inset-0" style={{ background: swatch }} />
        {isFloor && (
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg,transparent 0,transparent 18px,rgba(0,0,0,0.3) 18px,rgba(0,0,0,0.3) 19px)",
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-black/40 pointer-events-none" />
        <div className="absolute bottom-3 left-3 right-3">
          <span className="text-[0.5rem] tracking-[0.24em] font-mono uppercase text-white/80 bg-black/20 px-2 py-0.5">
            {product.finish ?? product.material ?? (isFloor ? "FLOOR" : "WALL")}
          </span>
        </div>
      </div>
    );
  }

  // If a photographic image is available
  if (media.primaryImage) {
    return (
      <div className={`relative overflow-hidden bg-[#0E1015] ${className}`}>
        <img
          src={media.primaryImage}
          alt={product.name}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
          onLoad={() => {
            setMediaState("LOADED");
          }}
          onError={() => {
            console.error(`[VÉRO MEDIA ERROR] ${product.id} → ${media.primaryImage}`);
            setMediaState("FAILED");
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07080E]/40 via-transparent to-transparent pointer-events-none" />

        {/* Temporary Media Debugger Indicator */}
        {showDebugger && (
          <div className="absolute bottom-2 right-2 z-20 pointer-events-none">
            <span
              className={`text-[0.5rem] font-mono uppercase px-1.5 py-0.5 border ${
                mediaState === "LOADED"
                  ? "border-emerald-500/50 text-emerald-400 bg-black/70"
                  : mediaState === "FAILED"
                  ? "border-rose-500/50 text-rose-400 bg-black/70"
                  : "border-amber-500/50 text-amber-400 bg-black/70"
              }`}
            >
              MEDIA: {mediaState}
            </span>
          </div>
        )}
      </div>
    );
  }

  // FURNITURE / LIGHTING / DECOR — render SVG fallback if no photo exists
  const svgContent = getFurnitureProductSVG(product.category, swatch, frameColor);

  return (
    <div className={`relative overflow-hidden bg-[#0E1015] ${className}`}>
      {/* Room-like background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#1a1c22] via-[#0e1015] to-[#0a0b0e]" />
      {/* Floor line */}
      <div className="absolute bottom-[28%] left-0 right-0 h-px bg-white/10" />
      {/* Ambient light from top */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-16 bg-white/[0.03] blur-2xl rounded-full" />

      {/* SVG Furniture silhouette */}
      <div
        className="absolute bottom-[25%] left-1/2 -translate-x-1/2"
        style={{
          width: "72%",
          maxWidth: 240,
          filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.7))",
        }}
        dangerouslySetInnerHTML={{ __html: svgContent }}
      />

      {/* Bottom gradient vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#07080E]/60 via-transparent to-transparent pointer-events-none" />

      {showDebugger && (
        <div className="absolute bottom-2 right-2 z-20 pointer-events-none">
          <span className="text-[0.5rem] font-mono uppercase px-1.5 py-0.5 border border-white/20 text-[#8C8B88] bg-black/70">
            MEDIA: SVG SCHEMATIC
          </span>
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────
// Inline SVG silhouettes per category
// ─────────────────────────────────────────────
function getFurnitureProductSVG(
  category: string,
  fill: string,
  frame: string
): string {
  switch (category) {
    case "sofa":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120" fill="none">
          <rect x="14" y="16" width="88" height="68" rx="12" fill="${fill}" opacity="0.95"/>
          <rect x="116" y="16" width="88" height="68" rx="12" fill="${fill}" opacity="0.93"/>
          <rect x="218" y="16" width="88" height="68" rx="12" fill="${fill}" opacity="0.95"/>
          <rect x="4" y="76" width="312" height="38" rx="8" fill="${fill}" opacity="0.85"/>
          <rect x="0" y="28" width="14" height="86" rx="7" fill="${frame}" opacity="0.9"/>
          <rect x="306" y="28" width="14" height="86" rx="7" fill="${frame}" opacity="0.9"/>
          <rect x="14" y="114" width="10" height="6" rx="3" fill="${frame}"/>
          <rect x="296" y="114" width="10" height="6" rx="3" fill="${frame}"/>
          <rect x="14" y="16" width="88" height="68" rx="12" fill="white" opacity="0.04"/>
        </svg>`;

    case "lounge-chair":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150" fill="none">
          <rect x="14" y="14" width="172" height="82" rx="18" fill="${fill}" opacity="0.95"/>
          <rect x="6" y="86" width="188" height="46" rx="12" fill="${fill}" opacity="0.88"/>
          <rect x="18" y="130" width="14" height="20" rx="6" fill="${frame}"/>
          <rect x="168" y="130" width="14" height="20" rx="6" fill="${frame}"/>
          <rect x="14" y="14" width="172" height="82" rx="18" fill="white" opacity="0.05"/>
        </svg>`;

    case "coffee-table":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 100" fill="none">
          <ellipse cx="140" cy="36" rx="128" ry="28" fill="${frame}" opacity="0.88"/>
          <rect x="20" y="56" width="14" height="44" rx="6" fill="${frame}" opacity="0.8"/>
          <rect x="246" y="56" width="14" height="44" rx="6" fill="${frame}" opacity="0.8"/>
          <rect x="100" y="62" width="14" height="34" rx="5" fill="${frame}" opacity="0.7"/>
          <rect x="166" y="62" width="14" height="34" rx="5" fill="${frame}" opacity="0.7"/>
        </svg>`;

    case "dining-table":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 110" fill="none">
          <rect x="6" y="28" width="328" height="32" rx="6" fill="${frame}" opacity="0.9"/>
          <rect x="26" y="60" width="16" height="50" rx="7" fill="${frame}" opacity="0.8"/>
          <rect x="298" y="60" width="16" height="50" rx="7" fill="${frame}" opacity="0.8"/>
          <rect x="154" y="60" width="16" height="42" rx="6" fill="${frame}" opacity="0.65"/>
        </svg>`;

    case "dining-chair":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 180" fill="none">
          <rect x="14" y="12" width="112" height="80" rx="14" fill="${fill}" opacity="0.92"/>
          <rect x="8" y="82" width="124" height="36" rx="10" fill="${fill}" opacity="0.85"/>
          <rect x="18" y="116" width="12" height="64" rx="5" fill="${frame}"/>
          <rect x="110" y="116" width="12" height="64" rx="5" fill="${frame}"/>
          <rect x="26" y="116" width="12" height="48" rx="4" fill="${frame}" opacity="0.8"/>
          <rect x="102" y="116" width="12" height="48" rx="4" fill="${frame}" opacity="0.8"/>
        </svg>`;

    case "floor-lamp":
    case "table-lamp":
    case "pendant":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 280" fill="none">
          <ellipse cx="50" cy="42" rx="42" ry="28" fill="${frame}" opacity="0.85"/>
          <ellipse cx="50" cy="42" rx="28" ry="16" fill="${fill}" opacity="0.5"/>
          <circle cx="50" cy="42" r="10" fill="white" opacity="0.25"/>
          <rect x="46" y="70" width="8" height="180" rx="4" fill="${frame}" opacity="0.8"/>
          <ellipse cx="50" cy="256" rx="32" ry="14" fill="${frame}" opacity="0.9"/>
        </svg>`;

    case "side-table":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" fill="none">
          <ellipse cx="70" cy="36" rx="60" ry="24" fill="${frame}" opacity="0.9"/>
          <rect x="32" y="56" width="14" height="84" rx="6" fill="${frame}" opacity="0.8"/>
          <rect x="94" y="56" width="14" height="84" rx="6" fill="${frame}" opacity="0.8"/>
        </svg>`;

    case "bed":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" fill="none">
          <rect x="6" y="6" width="308" height="70" rx="14" fill="${frame}" opacity="0.88"/>
          <rect x="6" y="66" width="308" height="82" rx="10" fill="${fill}" opacity="0.84"/>
          <rect x="24" y="78" width="100" height="44" rx="12" fill="${fill}" opacity="0.7"/>
          <rect x="196" y="78" width="100" height="44" rx="12" fill="${fill}" opacity="0.7"/>
          <rect x="14" y="148" width="16" height="32" rx="7" fill="${frame}"/>
          <rect x="290" y="148" width="16" height="32" rx="7" fill="${frame}"/>
        </svg>`;

    case "storage":
    case "mirror":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none">
          <rect x="6" y="6" width="188" height="188" rx="8" fill="${frame}" opacity="0.86"/>
          <rect x="18" y="18" width="164" height="164" rx="4" fill="${fill}" opacity="0.25"/>
          <line x1="6" y1="100" x2="194" y2="100" stroke="${fill}" stroke-width="4" opacity="0.3"/>
          <line x1="100" y1="6" x2="100" y2="194" stroke="${fill}" stroke-width="4" opacity="0.3"/>
          <circle cx="84" cy="52" r="7" fill="${fill}" opacity="0.6"/>
          <circle cx="84" cy="148" r="7" fill="${fill}" opacity="0.6"/>
          <circle cx="116" cy="52" r="7" fill="${fill}" opacity="0.6"/>
          <circle cx="116" cy="148" r="7" fill="${fill}" opacity="0.6"/>
        </svg>`;

    case "rug":
    case "carpet":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 180" fill="none">
          <rect x="6" y="6" width="288" height="168" rx="10" fill="${fill}" opacity="0.62"/>
          <rect x="20" y="20" width="260" height="140" rx="4" fill="none" stroke="${frame}" stroke-width="4" opacity="0.5"/>
          <rect x="36" y="36" width="228" height="108" rx="2" fill="none" stroke="${frame}" stroke-width="2" opacity="0.3"/>
        </svg>`;

    case "plant":
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 200" fill="none">
          <ellipse cx="60" cy="60" rx="46" ry="54" fill="#4a7c59" opacity="0.85"/>
          <ellipse cx="60" cy="40" rx="30" ry="36" fill="#5a8c69" opacity="0.7"/>
          <ellipse cx="40" cy="60" rx="22" ry="32" fill="#3d6b4a" opacity="0.6"/>
          <ellipse cx="80" cy="62" rx="22" ry="32" fill="#3d6b4a" opacity="0.6"/>
          <rect x="44" y="110" width="32" height="50" rx="4" fill="${frame}" opacity="0.85"/>
          <rect x="36" y="154" width="48" height="16" rx="4" fill="${frame}" opacity="0.9"/>
        </svg>`;

    case "object":
    default:
      return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" fill="none">
          <rect x="20" y="20" width="120" height="120" rx="18" fill="${fill}" opacity="0.85"/>
          <rect x="36" y="36" width="88" height="88" rx="10" fill="${frame}" opacity="0.15"/>
        </svg>`;
  }
}
