"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sliders,
  Box,
  Layers,
  Eye,
  Maximize2,
  DollarSign,
  Move,
  RotateCw,
  SunMedium,
  Check,
} from "lucide-react";

interface StudioLayer {
  id: string;
  name: string;
  enabled: boolean;
  cost: number;
}

interface SpatialStudioPreviewProps {
  onOpenSpatialStudio?: () => void;
}

export const SpatialStudioPreview: React.FC<SpatialStudioPreviewProps> = ({
  onOpenSpatialStudio,
}) => {
  const [viewMode, setViewMode] = useState<"after" | "before" | "split">("after");
  const [activeObject, setActiveObject] = useState<string>("chair");
  const [sliderPosition, setSliderPosition] = useState<number>(50);

  // Active layers inside the spatial prototype
  const [layers, setLayers] = useState<StudioLayer[]>([
    { id: "walls", name: "Wall Treatment: Micro-Cement Fluted", enabled: true, cost: 7200 },
    { id: "floor", name: "Flooring: Travertine Slabs 120×120", enabled: true, cost: 11400 },
    { id: "lighting", name: "Lighting: 2700K Architectural Downlights", enabled: true, cost: 4800 },
    { id: "chair", name: "Seating: Bouclé Sculptural Armchair", enabled: true, cost: 6800 },
    { id: "table", name: "Table: Travertine Low Plinth", enabled: true, cost: 5200 },
    { id: "drapery", name: "Acoustics: Floor-To-Ceiling Linen", enabled: true, cost: 3050 },
  ]);

  const toggleLayer = (id: string) => {
    setLayers((prev) =>
      prev.map((l) => (l.id === id ? { ...l, enabled: !l.enabled } : l))
    );
  };

  const totalEstimatedCost = layers
    .filter((l) => l.enabled)
    .reduce((sum, l) => sum + l.cost, 0);

  const objectsMetadata: Record<
    string,
    {
      name: string;
      origin: string;
      dimensions: string;
      coords: string;
      rotation: string;
      retailer: string;
      price: string;
    }
  > = {
    chair: {
      name: "ARCHITECTURAL BOUCLÉ LOUNGE CHAIR",
      origin: "Kortrijk Atelier / Edition 04",
      dimensions: "880 × 820 × 740 MM",
      coords: "X: +1.42M | Y: 0.00M | Z: -1.85M",
      rotation: "32° ORIENTATION",
      retailer: "VÉRO CURATED EDITIONS",
      price: "$6,800",
    },
    table: {
      name: "MONOLITHIC TRAVERTINE LOW TABLE",
      origin: "Tivoli Stone Workshop",
      dimensions: "1600 × 700 × 320 MM",
      coords: "X: -0.20M | Y: 0.00M | Z: -1.10M",
      rotation: "0° ALIGNED",
      retailer: "DE CASTELLI / VÉRO",
      price: "$5,200",
    },
    lighting: {
      name: "CAST BRONZE RECESSED DOWNLIGHT",
      origin: "Zurich Precision Luminaire",
      dimensions: "120 MM APERTURE",
      coords: "X: 0.00M | Y: +3.40M | Z: -1.50M",
      rotation: "NADIR 15° SPOT",
      retailer: "VIABIZZUNO ATELIER",
      price: "$1,200 / UNIT",
    },
  };

  const selectedMeta = objectsMetadata[activeObject] || objectsMetadata.chair;

  return (
    <section id="studio" className="relative w-full py-28 px-6 md:px-12 bg-[#07080E] border-b border-[#E8E3DA]/10">
      <div className="max-w-7xl mx-auto">
        {/* SCENE HEADER */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-16 hairline-b">
          <div className="space-y-3">
            <Badge sceneIndex="03" variant="outline">
              SPATIAL ATELIER / STUDIO PREVIEW
            </Badge>
            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-light text-[#E8E3DA] leading-[1.05]">
              Simulate Before Construction.
            </h2>
          </div>

          <div className="space-y-2 max-w-md">
            <p className="font-sans text-xs tracking-wider text-[#8C8B88] leading-relaxed">
              Real-time spatial manipulation. Place sculptural furniture, swap tactile surfaces, inspect photometric illumination, and compute exact material budgets before physical purchase.
            </p>
            <div className="flex items-center gap-2 text-[0.625rem] tracking-[0.2em] uppercase text-[#96674C] font-mono">
              <Box className="w-3.5 h-3.5" />
              <span>THREE.JS / WEBGL SPATIAL RUNTIME READY</span>
            </div>
          </div>
        </div>

        {/* STUDIO INTERACTIVE WORKSPACE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-12 items-start">
          {/* LEFT 8 COLS: 3D SPATIAL VIEWPORT & COMPARISON CANVAS */}
          <div className="lg:col-span-8 space-y-4">
            {/* Viewport Frame */}
            <div className="relative bg-[#0D0E12] border border-[#E8E3DA]/15 overflow-hidden shadow-2xl">
              {/* TOP VIEWPORT BAR */}
              <div className="p-4 bg-[#111216]/90 border-b border-[#E8E3DA]/10 flex flex-wrap items-center justify-between gap-4 text-[0.625rem] tracking-[0.2em] uppercase text-[#8C8B88]">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-500/80" />
                  <span className="text-[#E8E3DA] font-mono">VIEWPORT: PERSPECTIVE CAMERA 28MM</span>
                </div>

                {/* Before / After / Split View Toggles */}
                <div className="flex items-center gap-1 bg-[#07080E] p-1 border border-white/10 rounded-none">
                  <button
                    onClick={() => setViewMode("after")}
                    className={`px-3 py-1 text-[0.5625rem] tracking-[0.2em] transition-all cursor-pointer ${
                      viewMode === "after"
                        ? "bg-[#E8E3DA] text-[#07080E] font-medium"
                        : "text-[#8C8B88] hover:text-[#E8E3DA]"
                    }`}
                  >
                    PROPOSED DESIGN
                  </button>
                  <button
                    onClick={() => setViewMode("split")}
                    className={`px-3 py-1 text-[0.5625rem] tracking-[0.2em] transition-all cursor-pointer ${
                      viewMode === "split"
                        ? "bg-[#96674C] text-[#E8E3DA] font-medium"
                        : "text-[#8C8B88] hover:text-[#E8E3DA]"
                    }`}
                  >
                    BEFORE / AFTER SPLIT
                  </button>
                  <button
                    onClick={() => setViewMode("before")}
                    className={`px-3 py-1 text-[0.5625rem] tracking-[0.2em] transition-all cursor-pointer ${
                      viewMode === "before"
                        ? "bg-[#524442] text-[#E8E3DA] font-medium"
                        : "text-[#8C8B88] hover:text-[#E8E3DA]"
                    }`}
                  >
                    EXISTING SHELL
                  </button>
                </div>
              </div>

              {/* MAIN VISUAL CANVAS */}
              <div className="relative aspect-[16/10] w-full overflow-hidden select-none bg-black">
                {/* Proposed Design Image (After) */}
                <div className="absolute inset-0">
                  <Image
                    src="/images/hero-interior.jpg"
                    alt="Proposed Spatial Design"
                    fill
                    sizes="(max-width: 1024px) 100vw, 70vw"
                    className="object-cover object-center brightness-[0.95]"
                  />
                  <div className="absolute inset-0 bg-[#07080E]/20" />
                </div>

                {/* Existing Condition (Before) if split or before */}
                {(viewMode === "before" || viewMode === "split") && (
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{
                      clipPath:
                        viewMode === "split"
                          ? `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)`
                          : "none",
                    }}
                  >
                    <Image
                      src="/images/spatial-pavilion.jpg"
                      alt="Raw Shell Space"
                      fill
                      sizes="(max-width: 1024px) 100vw, 70vw"
                      className="object-cover object-center grayscale contrast-125 brightness-[0.65]"
                    />
                    <div className="absolute top-6 left-6 bg-[#07080E]/90 border border-white/20 px-3 py-1 text-[0.625rem] font-mono tracking-widest text-[#8C8B88] uppercase">
                      RAW UNMODIFIED SHELL
                    </div>
                  </div>
                )}

                {/* Split Handle for Interactive Comparison */}
                {viewMode === "split" && (
                  <>
                    <div
                      className="absolute top-0 bottom-0 w-[2px] bg-[#E8E3DA] pointer-events-none z-30"
                      style={{ left: `${sliderPosition}%` }}
                    >
                      <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#111216] border border-[#E8E3DA] flex items-center justify-center text-[0.625rem] font-mono text-[#E8E3DA] shadow-xl">
                        ↔
                      </div>
                    </div>
                    {/* Range input overlay */}
                    <input
                      type="range"
                      min="5"
                      max="95"
                      value={sliderPosition}
                      onChange={(e) => setSliderPosition(Number(e.target.value))}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-40"
                      aria-label="Before/After Split Slider"
                    />
                  </>
                )}

                {/* Spatial Anchor Pin (Interactive Furniture Target) */}
                <div
                  onClick={() => setActiveObject("chair")}
                  className={`absolute bottom-[28%] right-[32%] z-20 cursor-pointer group/pin ${
                    activeObject === "chair" ? "scale-110" : ""
                  }`}
                >
                  <div className="relative flex items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-[#96674C] opacity-40" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-[#E8E3DA] border-2 border-[#07080E]" />
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-[#111216]/95 border border-[#E8E3DA]/30 px-3 py-1 whitespace-nowrap text-[0.5625rem] tracking-[0.2em] text-[#E8E3DA] uppercase shadow-2xl opacity-0 group-hover/pin:opacity-100 transition-opacity">
                      BOUCLÉ ARMCHAIR [CLICK TO INSPECT]
                    </div>
                  </div>
                </div>

                {/* Table Pin */}
                <div
                  onClick={() => setActiveObject("table")}
                  className={`absolute bottom-[20%] left-[45%] z-20 cursor-pointer group/pin ${
                    activeObject === "table" ? "scale-110" : ""
                  }`}
                >
                  <div className="relative flex items-center justify-center">
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-[#D1C5B1] border-2 border-[#07080E]" />
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-[#111216]/95 border border-[#E8E3DA]/30 px-3 py-1 whitespace-nowrap text-[0.5625rem] tracking-[0.2em] text-[#E8E3DA] uppercase shadow-2xl opacity-0 group-hover/pin:opacity-100 transition-opacity">
                      TRAVERTINE TABLE [CLICK TO INSPECT]
                    </div>
                  </div>
                </div>

                {/* Downlight Pin */}
                <div
                  onClick={() => setActiveObject("lighting")}
                  className={`absolute top-[18%] right-[22%] z-20 cursor-pointer group/pin ${
                    activeObject === "lighting" ? "scale-110" : ""
                  }`}
                >
                  <div className="relative flex items-center justify-center">
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#96674C] border border-[#07080E]" />
                  </div>
                </div>

                {/* Bottom Viewport HUD HUD Readout */}
                <div className="absolute bottom-4 left-4 z-20 bg-[#07080E]/85 backdrop-blur-md border border-white/10 px-4 py-2 font-mono text-[0.625rem] text-[#8C8B88] tracking-widest">
                  COORDS: {selectedMeta.coords}
                </div>
              </div>

              {/* Viewport Control Bar */}
              <div className="p-4 bg-[#111216] border-t border-[#E8E3DA]/10 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2 text-[#8C8B88] text-[0.625rem] tracking-[0.2em] uppercase">
                    <Move className="w-3.5 h-3.5" />
                    <span>ORBIT: DRAG TO ROTATE SCENE</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#8C8B88] text-[0.625rem] tracking-[0.2em] uppercase">
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>ROTATION: {selectedMeta.rotation}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setActiveObject("chair")}
                    className={`px-3 py-1 text-[0.5625rem] tracking-[0.2em] uppercase border cursor-pointer ${
                      activeObject === "chair"
                        ? "bg-[#E8E3DA] text-[#07080E] border-[#E8E3DA]"
                        : "border-white/10 text-[#8C8B88] hover:text-[#E8E3DA]"
                    }`}
                  >
                    ARMCHAIR
                  </button>
                  <button
                    onClick={() => setActiveObject("table")}
                    className={`px-3 py-1 text-[0.5625rem] tracking-[0.2em] uppercase border cursor-pointer ${
                      activeObject === "table"
                        ? "bg-[#E8E3DA] text-[#07080E] border-[#E8E3DA]"
                        : "border-white/10 text-[#8C8B88] hover:text-[#E8E3DA]"
                    }`}
                  >
                    TABLE
                  </button>
                  <button
                    onClick={() => setActiveObject("lighting")}
                    className={`px-3 py-1 text-[0.5625rem] tracking-[0.2em] uppercase border cursor-pointer ${
                      activeObject === "lighting"
                        ? "bg-[#E8E3DA] text-[#07080E] border-[#E8E3DA]"
                        : "border-white/10 text-[#8C8B88] hover:text-[#E8E3DA]"
                    }`}
                  >
                    DOWNLIGHT
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT 4 COLS: ARCHITECTURAL LAYERS & BILL OF MATERIALS ESTIMATE */}
          <div className="lg:col-span-4 space-y-6">
            {/* ACTIVE OBJECT INSPECTION PANEL */}
            <div className="bg-[#111216] border border-[#E8E3DA]/15 p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E8E3DA]/10">
                <span className="text-[0.625rem] tracking-[0.25em] text-[#96674C] uppercase font-mono">
                  OBJECT TELEMETRY
                </span>
                <span className="text-xs font-mono text-[#E8E3DA]">
                  {selectedMeta.price}
                </span>
              </div>

              <div>
                <h4 className="font-serif text-2xl text-[#E8E3DA] font-light">
                  {selectedMeta.name}
                </h4>
                <p className="text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase mt-1">
                  {selectedMeta.origin}
                </p>
              </div>

              <div className="space-y-2 text-xs border-t border-[#E8E3DA]/10 pt-3 text-[#D1C5B1]/80">
                <div className="flex justify-between">
                  <span className="text-[#8C8B88]">DIMENSIONS</span>
                  <span className="font-mono">{selectedMeta.dimensions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8C8B88]">RETAILER PARTNER</span>
                  <span>{selectedMeta.retailer}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8C8B88]">PLACEMENT STATUS</span>
                  <span className="text-emerald-400 font-mono">ANCHORED IN ROOM</span>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  variant="solid-ivory"
                  size="sm"
                  className="w-full cursor-pointer"
                  onClick={onOpenSpatialStudio}
                >
                  ENTER 3D SPATIAL STUDIO →
                </Button>
              </div>
            </div>

            {/* ARCHITECTURAL LAYERS & REAL-TIME BUDGET CALCULATION */}
            <div className="bg-[#0D0E12] border border-[#E8E3DA]/10 p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#E8E3DA]/10">
                <div className="flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-[#96674C]" />
                  <span className="text-[0.625rem] tracking-[0.25em] text-[#8C8B88] uppercase">
                    ARCHITECTURAL LAYERS
                  </span>
                </div>
                <span className="text-[0.625rem] tracking-[0.2em] text-[#96674C] font-mono">
                  ACTIVE: {layers.filter((l) => l.enabled).length}/{layers.length}
                </span>
              </div>

              {/* Layer checkboxes */}
              <div className="space-y-2.5">
                {layers.map((layer) => (
                  <button
                    key={layer.id}
                    onClick={() => toggleLayer(layer.id)}
                    className="w-full flex items-center justify-between p-2.5 bg-[#111216]/60 border border-white/5 hover:border-white/20 transition-all text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-3.5 h-3.5 border flex items-center justify-center transition-colors ${
                          layer.enabled
                            ? "bg-[#96674C] border-[#96674C]"
                            : "border-white/20 bg-transparent"
                        }`}
                      >
                        {layer.enabled && <Check className="w-2.5 h-2.5 text-white" />}
                      </div>
                      <span className="text-xs tracking-wider text-[#D1C5B1]">
                        {layer.name}
                      </span>
                    </div>

                    <span className="text-xs font-mono text-[#8C8B88]">
                      ${layer.cost.toLocaleString()}
                    </span>
                  </button>
                ))}
              </div>

              {/* ESTIMATED TOTAL BUDGET */}
              <div className="pt-4 border-t border-[#E8E3DA]/10 flex items-center justify-between">
                <div>
                  <span className="text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase block">
                    TOTAL ARCHITECTURAL ESTIMATE
                  </span>
                  <span className="text-[0.5625rem] tracking-wider text-[#8C8B88]">
                    INCLUDING MATERIALS & CURATED PIECES
                  </span>
                </div>

                <div className="text-right">
                  <span className="font-serif text-3xl text-[#E8E3DA] font-light">
                    ${totalEstimatedCost.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
