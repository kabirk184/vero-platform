"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sliders, Check, Layers, Sparkles } from "lucide-react";

interface MaterialItem {
  id: string;
  name: string;
  origin: string;
  category: string;
  finish: string;
  lrv: string;
  tactileDescription: string;
  recommendedSurfaces: string[];
  swatchTone: string;
  borderTone: string;
  accentNote: string;
}

export const MaterialLab: React.FC = () => {
  const materials: MaterialItem[] = [
    {
      id: "travertine-navona",
      name: "TRAVERTINE NAVONA",
      origin: "Tivoli, Italy",
      category: "Natural Stone",
      finish: "Cross-Cut Open Pore Honed",
      lrv: "42% Soft Reflection",
      tactileDescription:
        "Subtle warmth with natural linear vesicular cavities. Absorbs hard harsh reflections into a diffuse architectural glow.",
      recommendedSurfaces: ["Low Plinths", "Floor Slabs", "Fireplace Monoliths"],
      swatchTone: "bg-[#D1C5B1]",
      borderTone: "border-[#D1C5B1]/30",
      accentNote: "Calm, porous, ancient mineral depth",
    },
    {
      id: "shou-sugi-ban",
      name: "CHARRED SHOU SUGI BAN",
      origin: "Nagano, Japan",
      category: "Architectural Timber",
      finish: "Heavy Alligator Char / Oil Sealed",
      lrv: "6% Deep Shadow",
      tactileDescription:
        "Carbonized organic texture with crystalline charcoal facet reflections under raking downlights.",
      recommendedSurfaces: ["Feature Walls", "Monolithic Partition Slats", "Cabinetry"],
      swatchTone: "bg-[#111216]",
      borderTone: "border-[#524442]/50",
      accentNote: "Acoustically absorbent, deep grounding presence",
    },
    {
      id: "calacatta-viola",
      name: "CALACATTA VIOLA",
      origin: "Carrara, Italy",
      category: "Metamorphic Marble",
      finish: "Satin Silk Brushed",
      lrv: "36% Specular Luster",
      tactileDescription:
        "Creamy ivory field interrupted by dramatic burgundy and deep violet brecciated mineral veins.",
      recommendedSurfaces: ["Kitchen Islands", "Bathroom Vanity Blocks", "Pedestals"],
      swatchTone: "bg-[#524442]",
      borderTone: "border-[#96674C]/40",
      accentNote: "High contrast luxury focal point",
    },
    {
      id: "belgian-linen",
      name: "RAW BELGIAN LINEN",
      origin: "Kortrijk, Belgium",
      category: "Tactile Textile",
      finish: "Heavy Washed Slub Weave",
      lrv: "52% Diffuse Scatter",
      tactileDescription:
        "Unbleached flax yarn with irregular artisanal slubs that soften sound and ambient room reverberation.",
      recommendedSurfaces: ["Modular Sofas", "Ceiling-High Drapery", "Acoustic Wall Panels"],
      swatchTone: "bg-[#E8E3DA]",
      borderTone: "border-[#E8E3DA]/30",
      accentNote: "Organic softness, breathable quiet luxury",
    },
    {
      id: "patinated-bronze",
      name: "BURNISHED ARCHITECTURAL BRONZE",
      origin: "Zurich Foundry, Switzerland",
      category: "Hand-Rubbed Metal",
      finish: "Wax-Finished Dark Bronze",
      lrv: "14% Directional Sheen",
      tactileDescription:
        "Deep chocolate undertones with soft amber edge highlights that patina naturally with touch and atmosphere.",
      recommendedSurfaces: ["Architectural Hardware", "Door Portals", "Luminaires"],
      swatchTone: "bg-[#96674C]",
      borderTone: "border-[#96674C]/60",
      accentNote: "Tactile weight, timeless warm metal",
    },
  ];

  const [activeMaterial, setActiveMaterial] = useState<MaterialItem>(materials[0]);
  const [selectedSurface, setSelectedSurface] = useState<string>("Floor Slabs");

  return (
    <section id="materials" className="relative w-full py-28 px-6 md:px-12 bg-[#0D0E12] border-b border-[#E8E3DA]/10">
      <div className="max-w-7xl mx-auto">
        {/* SCENE HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-16 hairline-b">
          <div className="space-y-3">
            <Badge sceneIndex="02" variant="outline">
              TACTILE ARCHIVE / MATERIALITY
            </Badge>
            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-light text-[#E8E3DA] leading-[1.05]">
              Real Physical Matter, Digitized.
            </h2>
          </div>

          <p className="font-sans text-xs tracking-wider text-[#8C8B88] max-w-sm leading-relaxed">
            Every surface in the VÉRO engine is calibrated from spectral photometric scans of quarry stone, artisanal timber, and hand-woven textiles.
          </p>
        </div>

        {/* MATERIAL LAB INTERACTION GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-16 items-start">
          {/* LEFT: SWATCH SELECTION & PROVENANCE */}
          <div className="lg:col-span-5 space-y-4">
            <div className="text-[0.625rem] tracking-[0.25em] text-[#8C8B88] uppercase mb-4">
              SELECT MATERIAL PROTOTYPE
            </div>

            <div className="space-y-3">
              {materials.map((mat) => {
                const isSelected = activeMaterial.id === mat.id;
                return (
                  <button
                    key={mat.id}
                    onClick={() => {
                      setActiveMaterial(mat);
                      setSelectedSurface(mat.recommendedSurfaces[0]);
                    }}
                    className={`w-full text-left p-5 transition-all duration-300 flex items-center justify-between border cursor-pointer ${
                      isSelected
                        ? "bg-[#111216] border-[#E8E3DA]/40 shadow-xl"
                        : "bg-[#07080E]/40 border-white/[0.06] hover:border-white/20 hover:bg-[#111216]/50"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {/* Swatch token */}
                      <div
                        className={`w-8 h-8 rounded-none border ${mat.borderTone} ${mat.swatchTone} shadow-inner flex items-center justify-center`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#07080E]" />}
                      </div>

                      <div>
                        <div className="text-xs tracking-[0.16em] uppercase font-sans text-[#E8E3DA]">
                          {mat.name}
                        </div>
                        <div className="text-[0.625rem] tracking-[0.18em] text-[#8C8B88] uppercase">
                          {mat.origin} • {mat.category}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[0.625rem] font-mono text-[#96674C]">
                        LRV: {mat.lrv.split(" ")[0]}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: LIVE ARCHITECTURAL MATERIAL SPECIFICATION INSPECTOR */}
          <div className="lg:col-span-7">
            <div className="bg-[#111216] border border-[#E8E3DA]/15 p-8 sm:p-10 space-y-8 relative overflow-hidden">
              {/* Subtle accent glow */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#96674C]/10 rounded-full blur-[80px] pointer-events-none" />

              {/* SPECIFICATION HEADER */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E8E3DA]/10">
                <div>
                  <span className="text-[0.625rem] tracking-[0.25em] text-[#96674C] uppercase font-mono block mb-1">
                    PHYSICAL SPECIFICATION / 02-B
                  </span>
                  <h3 className="font-serif text-3xl sm:text-4xl text-[#E8E3DA] font-light">
                    {activeMaterial.name}
                  </h3>
                </div>

                <div className="text-right">
                  <span className="text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase block">
                    QUARRY / ATELIER
                  </span>
                  <span className="text-xs tracking-wider text-[#D1C5B1]">
                    {activeMaterial.origin}
                  </span>
                </div>
              </div>

              {/* TACTILE & SENSORY DESCRIPTION */}
              <div className="space-y-2">
                <span className="text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase block">
                  TACTILE PROFILE
                </span>
                <p className="font-serif text-xl sm:text-2xl text-[#D1C5B1] font-light leading-relaxed italic">
                  &ldquo;{activeMaterial.tactileDescription}&rdquo;
                </p>
              </div>

              {/* PHOTOMETRIC METRICS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-[#E8E3DA]/10 text-xs">
                <div>
                  <span className="text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase block mb-1">
                    SURFACE FINISH
                  </span>
                  <span className="text-[#E8E3DA] tracking-wider">
                    {activeMaterial.finish}
                  </span>
                </div>

                <div>
                  <span className="text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase block mb-1">
                    LIGHT REFLECTANCE (LRV)
                  </span>
                  <span className="text-[#E8E3DA] tracking-wider font-mono">
                    {activeMaterial.lrv}
                  </span>
                </div>

                <div>
                  <span className="text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase block mb-1">
                    ACOUSTIC BEHAVIOR
                  </span>
                  <span className="text-[#E8E3DA] tracking-wider">
                    {activeMaterial.accentNote}
                  </span>
                </div>
              </div>

              {/* INTERACTIVE APPLICATION SLOTS */}
              <div className="pt-4 border-t border-[#E8E3DA]/10 space-y-4">
                <span className="text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase block">
                  TEST SURFACE APPLICATION IN 3D SPACE
                </span>

                <div className="flex flex-wrap gap-3">
                  {activeMaterial.recommendedSurfaces.map((surf) => (
                    <button
                      key={surf}
                      onClick={() => setSelectedSurface(surf)}
                      className={`px-4 py-2 text-[0.625rem] tracking-[0.2em] uppercase rounded-none border transition-all cursor-pointer ${
                        selectedSurface === surf
                          ? "bg-[#E8E3DA] text-[#07080E] font-medium border-[#E8E3DA]"
                          : "border-white/10 text-[#8C8B88] hover:text-[#E8E3DA] hover:border-white/30"
                      }`}
                    >
                      APPLY TO {surf}
                    </button>
                  ))}
                </div>

                <div className="p-4 bg-[#07080E]/70 border border-white/5 flex items-center justify-between text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase">
                  <span>ACTIVE ASSIGNMENT: {activeMaterial.name} → {selectedSurface}</span>
                  <span className="text-[#96674C] font-mono">MAP: 4096 PX PBR READY</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
