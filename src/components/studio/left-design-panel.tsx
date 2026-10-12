"use client";

import React, { useState } from "react";
import {
  StudioDesignState,
  WALL_MATERIALS,
  FLOOR_MATERIALS,
  FURNITURE_CATALOG,
  FurnitureCategory,
  LightMode,
} from "./types";
import { Sliders, Sun, Moon, Sparkles, Layers, Box, Eye } from "lucide-react";

interface LeftDesignPanelProps {
  state: StudioDesignState;
  onUpdateState: (partial: Partial<StudioDesignState>) => void;
  onAddFurniture: (type: string) => void;
}

export const LeftDesignPanel: React.FC<LeftDesignPanelProps> = ({
  state,
  onUpdateState,
  onAddFurniture,
}) => {
  const [activeTab, setActiveTab] = useState<"arch" | "furnish" | "atmosphere">("arch");
  const [furnCategory, setFurnCategory] = useState<FurnitureCategory>("seating");

  return (
    <aside className="w-full lg:w-80 xl:w-96 flex flex-col bg-[#0A0B0F]/90 backdrop-blur-xl border-r border-[#E8E3DA]/10 text-[#E8E3DA] select-none h-full z-20">
      {/* PANEL TABS */}
      <div className="grid grid-cols-3 border-b border-[#E8E3DA]/10 bg-[#07080E]/60">
        <button
          onClick={() => setActiveTab("arch")}
          className={`py-3.5 text-[0.625rem] tracking-[0.22em] uppercase font-mono transition-all cursor-pointer ${
            activeTab === "arch"
              ? "text-[#E8E3DA] border-b-2 border-b-[#96674C] bg-[#111216]"
              : "text-[#8C8B88] hover:text-[#D1C5B1]"
          }`}
        >
          SURFACES
        </button>
        <button
          onClick={() => setActiveTab("furnish")}
          className={`py-3.5 text-[0.625rem] tracking-[0.22em] uppercase font-mono transition-all cursor-pointer ${
            activeTab === "furnish"
              ? "text-[#E8E3DA] border-b-2 border-b-[#96674C] bg-[#111216]"
              : "text-[#8C8B88] hover:text-[#D1C5B1]"
          }`}
        >
          FURNISH
        </button>
        <button
          onClick={() => setActiveTab("atmosphere")}
          className={`py-3.5 text-[0.625rem] tracking-[0.22em] uppercase font-mono transition-all cursor-pointer ${
            activeTab === "atmosphere"
              ? "text-[#E8E3DA] border-b-2 border-b-[#96674C] bg-[#111216]"
              : "text-[#8C8B88] hover:text-[#D1C5B1]"
          }`}
        >
          LIGHT
        </button>
      </div>

      <div className="p-6 overflow-y-auto space-y-7 flex-1">
        {/* =========================================================================
            TAB 1: ARCHITECTURE SURFACES (WALLS & FLOORING)
            ========================================================================= */}
        {activeTab === "arch" && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[0.625rem] tracking-[0.24em] uppercase font-mono text-[#D1C5B1]">
                  WALL TREATMENT
                </span>
                <span className="text-[0.5625rem] tracking-[0.16em] uppercase text-[#8C8B88]">
                  MICRO-TEXTURES
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {WALL_MATERIALS.map((mat) => (
                  <button
                    key={mat.id}
                    onClick={() => onUpdateState({ wallMaterialId: mat.id })}
                    className={`p-3 text-left border transition-all cursor-pointer flex flex-col justify-between h-20 ${
                      state.wallMaterialId === mat.id
                        ? "border-[#E8E3DA] bg-white/[0.04] shadow-lg shadow-black/50"
                        : "border-white/10 hover:border-white/20 bg-[#0E1015]"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className="w-4 h-4 rounded-none border border-white/20"
                        style={{ backgroundColor: mat.previewColor }}
                      />
                      {state.wallMaterialId === mat.id && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#96674C]" />
                      )}
                    </div>
                    <span className="text-[0.6875rem] font-sans tracking-wide text-[#E8E3DA] truncate">
                      {mat.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-[#E8E3DA]/10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[0.625rem] tracking-[0.24em] uppercase font-mono text-[#D1C5B1]">
                  FLOORING MATERIAL
                </span>
                <span className="text-[0.5625rem] tracking-[0.16em] uppercase text-[#8C8B88]">
                  WOOD / MINERAL
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {FLOOR_MATERIALS.map((mat) => (
                  <button
                    key={mat.id}
                    onClick={() => onUpdateState({ floorMaterialId: mat.id })}
                    className={`p-3 text-left border transition-all cursor-pointer flex flex-col justify-between h-20 ${
                      state.floorMaterialId === mat.id
                        ? "border-[#E8E3DA] bg-white/[0.04] shadow-lg shadow-black/50"
                        : "border-white/10 hover:border-white/20 bg-[#0E1015]"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className="w-4 h-4 rounded-none border border-white/20"
                        style={{ backgroundColor: mat.previewColor }}
                      />
                      {state.floorMaterialId === mat.id && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#96674C]" />
                      )}
                    </div>
                    <span className="text-[0.6875rem] font-sans tracking-wide text-[#E8E3DA] truncate">
                      {mat.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 bg-white/[0.02] border border-white/10 text-[0.625rem] tracking-wider text-[#8C8B88] leading-relaxed">
              <span className="text-[#D1C5B1] font-mono block mb-1">
                ARCHITECTURAL SPECIFICATION
              </span>
              Surfaces are rendered in real-time with micro-roughness calibrated to Rotterdam high-exposure glazing.
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 2: FURNISH (CURATED FURNITURE PIECES)
            ========================================================================= */}
        {activeTab === "furnish" && (
          <div className="space-y-5">
            {/* Category Filter */}
            <div className="flex items-center gap-1.5 bg-[#07080E] p-1 border border-white/10 text-[0.5625rem] tracking-[0.2em] font-mono uppercase">
              {(["seating", "tables", "lighting", "decor"] as FurnitureCategory[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFurnCategory(cat)}
                  className={`flex-1 py-1.5 text-center transition-all cursor-pointer ${
                    furnCategory === cat
                      ? "bg-[#E8E3DA] text-[#07080E] font-medium"
                      : "text-[#8C8B88] hover:text-[#E8E3DA]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Catalog Items */}
            <div className="space-y-3">
              {FURNITURE_CATALOG.filter((f) => f.category === furnCategory).map((item) => (
                <div
                  key={item.type}
                  className="p-3.5 bg-[#0E1015] border border-white/10 hover:border-white/25 transition-all space-y-2 group"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-xs font-serif text-[#E8E3DA] tracking-wide">
                        {item.name}
                      </h4>
                      <p className="text-[0.5625rem] tracking-wider font-mono text-[#8C8B88] uppercase mt-0.5">
                        {item.designer}
                      </p>
                    </div>
                    <span className="text-[0.6875rem] font-mono text-[#D1C5B1]">
                      {item.price}
                    </span>
                  </div>

                  <div className="text-[0.5625rem] text-[#8C8B88] tracking-widest font-mono">
                    {item.dimensions}
                  </div>

                  <button
                    onClick={() => onAddFurniture(item.type)}
                    className="w-full mt-2 py-2 text-center text-[0.625rem] tracking-[0.22em] font-mono uppercase bg-white/[0.04] hover:bg-[#E8E3DA] hover:text-[#07080E] border border-white/10 transition-all cursor-pointer"
                  >
                    + ADD TO SCENE
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 3: ATMOSPHERE & DIRECTIONAL LIGHTING
            ========================================================================= */}
        {activeTab === "atmosphere" && (
          <div className="space-y-6">
            <div>
              <span className="text-[0.625rem] tracking-[0.24em] uppercase font-mono text-[#D1C5B1] block mb-3">
                CHRONO-CALIBRATION
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(["daylight", "dusk", "nocturne"] as LightMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => onUpdateState({ lightMode: mode })}
                    className={`p-3 text-center border transition-all cursor-pointer ${
                      state.lightMode === mode
                        ? "border-[#E8E3DA] bg-white/[0.06] text-[#E8E3DA]"
                        : "border-white/10 text-[#8C8B88] hover:text-[#E8E3DA] bg-[#0E1015]"
                    }`}
                  >
                    <span className="text-[0.625rem] tracking-[0.2em] font-mono uppercase block">
                      {mode}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Directional Sunlight Controls */}
            <div className="space-y-4 pt-4 border-t border-[#E8E3DA]/10">
              <span className="text-[0.625rem] tracking-[0.24em] uppercase font-mono text-[#D1C5B1] block">
                DIRECTIONAL SUNLIGHT CALIBRATION
              </span>

              {/* Sun Azimuth */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[0.5625rem] font-mono text-[#8C8B88]">
                  <span>SUN AZIMUTH (ROTATION)</span>
                  <span>{state.sunSettings.azimuth}°</span>
                </div>
                <input
                  type="range"
                  min="45"
                  max="315"
                  value={state.sunSettings.azimuth}
                  onChange={(e) =>
                    onUpdateState({
                      sunSettings: {
                        ...state.sunSettings,
                        azimuth: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full accent-[#96674C] bg-white/10 h-1 cursor-pointer"
                />
              </div>

              {/* Sun Elevation */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[0.5625rem] font-mono text-[#8C8B88]">
                  <span>SOLAR ELEVATION</span>
                  <span>{state.sunSettings.elevation}°</span>
                </div>
                <input
                  type="range"
                  min="12"
                  max="75"
                  value={state.sunSettings.elevation}
                  onChange={(e) =>
                    onUpdateState({
                      sunSettings: {
                        ...state.sunSettings,
                        elevation: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full accent-[#96674C] bg-white/10 h-1 cursor-pointer"
                />
              </div>

              {/* Sun Intensity */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[0.5625rem] font-mono text-[#8C8B88]">
                  <span>LUMEN INTENSITY</span>
                  <span>{(state.sunSettings.intensity * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={state.sunSettings.intensity}
                  onChange={(e) =>
                    onUpdateState({
                      sunSettings: {
                        ...state.sunSettings,
                        intensity: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full accent-[#96674C] bg-white/10 h-1 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
