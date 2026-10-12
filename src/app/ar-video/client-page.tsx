"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { ARVideoViewer, ARTrackingStatus } from "@/components/ar-video/ar-video-viewer";
import { CommerceDeck } from "@/components/ar-video/commerce-deck";
import { useARCapabilities } from "@/components/ar-video/use-ar-capabilities";
import { useModelViewerScript } from "@/components/ar-video/use-model-viewer-script";
import { PRIMARY_AR_VIDEO_ASSET, getARVideoAssetByProductId, getARVideoAsset } from "@/types/ar-video";
import {
  Sparkles,
  Layers,
  Camera,
  Shield,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from "lucide-react";

export default function ARVideoClientPage() {
  const searchParams = useSearchParams();
  const productParam = searchParams.get("product");
  const assetParam = searchParams.get("asset");

  const asset =
    (productParam ? getARVideoAssetByProductId(productParam) : undefined) ??
    (assetParam ? getARVideoAsset(assetParam) : undefined) ??
    PRIMARY_AR_VIDEO_ASSET;

  const capabilities = useARCapabilities();
  const { isLoaded: isScriptLoaded, loadError } = useModelViewerScript();
  const [currentTrackingStatus, setCurrentTrackingStatus] = useState<ARTrackingStatus>("INITIALIZING");

  return (
    <div className="min-h-screen bg-[#07080E] text-[#E8E3DA] font-sans antialiased flex flex-col selection:bg-[#96674C]/30 selection:text-[#E8E3DA]">
      <Navigation />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-12 pt-28 sm:pt-32 pb-20 space-y-12">
        {/* Editorial Sub-Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="text-[0.625rem] font-mono tracking-[0.3em] uppercase text-[#96674C]">
                NEW EXPERIENCE
              </span>
              <span className="text-[#8C8B88]/40">/</span>
              <span className="text-[0.625rem] font-mono tracking-[0.26em] uppercase text-[#D1C5B1]">
                PART 2: REAL AR MOVEMENT &amp; FLOOR PLACEMENT
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#E8E3DA] font-light leading-tight">
              AR Video
            </h1>
            <p className="text-xs sm:text-sm text-[#8C8B88] font-sans leading-relaxed">
              Quiet luxury furniture visualization through genuine camera augmented reality. Powered by Google
              model-viewer 4.3.1 with real 1:1 scale floor placement and decoupled commerce pipelines.
            </p>
          </div>

          {/* Device / Pathway indicator */}
          <div className="flex flex-col items-start md:items-end gap-2 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[#8C8B88] uppercase text-[0.625rem] tracking-[0.2em]">PATHWAY:</span>
              <span className="text-[#E8E3DA] uppercase text-[0.6875rem] font-semibold">
                {capabilities.supportedPathway !== "none" ? capabilities.supportedPathway : "Desktop Preview"}
              </span>
            </div>
            <span className="text-[0.5625rem] text-[#8C8B88] max-w-xs text-left md:text-right">
              {capabilities.recommendation}
            </span>
          </div>
        </div>

        {/* Script Load Error Warning if CDN blocked */}
        {loadError && (
          <div className="p-4 bg-rose-950/40 border border-rose-500/30 text-xs font-mono text-rose-300 flex items-center gap-3">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{loadError}</span>
          </div>
        )}

        {/* Core Layout: 3D AR Viewer (dominant) + Commerce Architecture Deck */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Dominant Viewport Column (7 cols on lg) */}
          <div className="lg:col-span-7 space-y-4">
            <ARVideoViewer
              asset={asset}
              capabilities={capabilities}
              isScriptLoaded={isScriptLoaded}
              onStatusChange={setCurrentTrackingStatus}
            />

            {/* Micro-guide note below viewport */}
            <div className="flex flex-wrap items-center justify-between gap-4 px-2 text-[0.625rem] font-mono text-[#8C8B88]">
              <div className="flex items-center gap-4">
                <span>• WebXR (Chrome/Android)</span>
                <span>• Scene Viewer (Google ARCore)</span>
                <span>• Quick Look (Apple iOS USDZ)</span>
              </div>
              <div className="text-right text-[#D1C5B1]/70">
                1:1 Scale · Floor Anchored · Quiet Luxury
              </div>
            </div>
          </div>

          {/* Commerce & Product Deck Column (5 cols on lg) */}
          <div className="lg:col-span-5">
            <CommerceDeck asset={asset} capabilities={capabilities} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
