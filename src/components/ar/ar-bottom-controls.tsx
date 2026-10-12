"use client";

import React, { useState } from "react";
import {
  FURNITURE_CATALOG,
  FurnitureCategory,
  WALL_MATERIALS,
} from "../studio/types";
import { Plus, Layers, Image as ImageIcon, Sparkles, X } from "lucide-react";

interface ARBottomControlsProps {
  onStartPlacingFurniture: (type: string) => void;
  onSelectWallMaterial: (id: string | null) => void;
  activeWallMaterialId: string | null;
  onUploadPhotoTrigger: (photoUrl: string) => void;
  onOpenShowroom: () => void;
  onSaveDesign: () => void;
}

export const ARBottomControls: React.FC<ARBottomControlsProps> = ({
  onStartPlacingFurniture,
  onSelectWallMaterial,
  activeWallMaterialId,
  onUploadPhotoTrigger,
  onOpenShowroom,
  onSaveDesign,
}) => {
  const [activeSheet, setActiveSheet] = useState<"none" | "furniture" | "walls">("none");
  const [furnCategory, setFurnCategory] = useState<FurnitureCategory>("seating");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onUploadPhotoTrigger(url);
    }
  };

  return (
    <div className="absolute bottom-6 left-0 right-0 z-30 flex flex-col items-center px-4 pointer-events-none select-none">
      {/* =========================================================================
          SLIDE-UP ARCHITECTURAL SHEET FOR FURNITURE OR WALL MATERIALS
          ========================================================================= */}
      {activeSheet !== "none" && (
        <div className="w-full max-w-lg mb-4 bg-[#0A0B0F]/95 backdrop-blur-xl border border-[#E8E3DA]/15 p-5 shadow-2xl pointer-events-auto animate-in slide-in-from-bottom duration-300">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8E3DA]/10 mb-4">
            <span className="text-[0.625rem] tracking-[0.24em] font-mono uppercase text-[#96674C]">
              {activeSheet === "furniture" ? "CURATED PIECES" : "ARCHITECTURAL SURFACES"}
            </span>
            <button
              onClick={() => setActiveSheet("none")}
              className="text-[#8C8B88] hover:text-[#E8E3DA] text-xs font-mono cursor-pointer"
            >
              [✕ CLOSE]
            </button>
          </div>

          {/* FURNITURE SELECTOR */}
          {activeSheet === "furniture" && (
            <div className="space-y-4">
              <div className="flex items-center gap-1 bg-[#07080E] p-1 border border-white/10 text-[0.5625rem] font-mono uppercase">
                {(["seating", "tables", "lighting", "decor"] as FurnitureCategory[]).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFurnCategory(cat)}
                    className={`flex-1 py-1 text-center transition-all cursor-pointer ${
                      furnCategory === cat
                        ? "bg-[#E8E3DA] text-[#07080E] font-medium"
                        : "text-[#8C8B88] hover:text-[#E8E3DA]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 max-h-56 overflow-y-auto">
                {FURNITURE_CATALOG.filter((f) => f.category === furnCategory).map((item) => (
                  <button
                    key={item.type}
                    onClick={() => {
                      onStartPlacingFurniture(item.type);
                      setActiveSheet("none");
                    }}
                    className="p-3 text-left bg-[#0E1015] border border-white/10 hover:border-[#E8E3DA] transition-all cursor-pointer flex flex-col justify-between h-24"
                  >
                    <div>
                      <h4 className="text-xs font-serif text-[#E8E3DA] truncate">
                        {item.name}
                      </h4>
                      <p className="text-[0.5rem] font-mono text-[#8C8B88] truncate mt-0.5">
                        {item.designer}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[0.5625rem] font-mono text-[#D1C5B1]">
                      <span>{item.price}</span>
                      <span className="text-[#96674C]">+ PLACE</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* WALL FINISHES SELECTOR */}
          {activeSheet === "walls" && (
            <div className="space-y-4">
              <div className="text-[0.5625rem] tracking-wider text-[#8C8B88] leading-relaxed">
                Apply mineral finishes and textures to your room boundary.
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {WALL_MATERIALS.map((mat) => (
                  <button
                    key={mat.id}
                    onClick={() => {
                      onSelectWallMaterial(
                        activeWallMaterialId === mat.id ? null : mat.id
                      );
                    }}
                    className={`p-3 text-left border transition-all cursor-pointer flex flex-col justify-between h-20 ${
                      activeWallMaterialId === mat.id
                        ? "border-[#E8E3DA] bg-white/[0.08]"
                        : "border-white/10 hover:border-white/20 bg-[#0E1015]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="w-4 h-4 border border-white/20"
                        style={{ backgroundColor: mat.previewColor }}
                      />
                      {activeWallMaterialId === mat.id && (
                        <span className="text-[0.5rem] font-mono text-[#96674C]">ACTIVE</span>
                      )}
                    </div>
                    <span className="text-xs font-sans text-[#E8E3DA] truncate">
                      {mat.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          PRIMARY BOTTOM ACTION DOCK (Quiet Luxury Pill)
          ========================================================================= */}
      <div className="flex items-center gap-2 p-1.5 bg-[#07080E]/90 backdrop-blur-md border border-[#E8E3DA]/20 rounded-full shadow-2xl pointer-events-auto">
        {/* ADD PIECE */}
        <button
          onClick={() => setActiveSheet(activeSheet === "furniture" ? "none" : "furniture")}
          className={`flex items-center gap-1.5 px-4 py-2 text-[0.625rem] tracking-[0.2em] font-mono uppercase rounded-full transition-all cursor-pointer ${
            activeSheet === "furniture"
              ? "bg-[#E8E3DA] text-[#07080E] font-medium"
              : "text-[#E8E3DA] hover:bg-white/[0.08]"
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>ADD PIECE</span>
        </button>

        {/* CHANGE WALL */}
        <button
          onClick={() => setActiveSheet(activeSheet === "walls" ? "none" : "walls")}
          className={`flex items-center gap-1.5 px-4 py-2 text-[0.625rem] tracking-[0.2em] font-mono uppercase rounded-full transition-all cursor-pointer ${
            activeSheet === "walls"
              ? "bg-[#E8E3DA] text-[#07080E] font-medium"
              : "text-[#D1C5B1] hover:bg-white/[0.08]"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>WALLS</span>
        </button>

        {/* UPLOAD PHOTO FALLBACK */}
        <label className="flex items-center gap-1.5 px-3 py-2 text-[0.625rem] tracking-[0.2em] font-mono uppercase rounded-full text-[#8C8B88] hover:text-[#E8E3DA] hover:bg-white/[0.08] transition-all cursor-pointer">
          <ImageIcon className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">PHOTO</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {/* SAVE DESIGN */}
        <button
          onClick={onSaveDesign}
          className="px-3.5 py-2 text-[0.625rem] tracking-[0.2em] font-mono uppercase rounded-full text-[#96674C] hover:text-[#D1C5B1] hover:bg-white/[0.08] transition-all cursor-pointer"
        >
          SAVE
        </button>

        {/* 3D SHOWROOM */}
        <button
          onClick={onOpenShowroom}
          className="px-3.5 py-2 text-[0.625rem] tracking-[0.2em] font-mono uppercase rounded-full text-[#8C8B88] hover:text-[#E8E3DA] hover:bg-white/[0.08] transition-all cursor-pointer"
          title="Return to 3D Showroom"
        >
          SHOWROOM →
        </button>
      </div>
    </div>
  );
};
