"use client";

import React from "react";
import { PlacedFurniture, FURNITURE_CATALOG } from "../studio/types";
import { RotateCw, Trash2, X } from "lucide-react";

interface ARObjectSheetProps {
  selectedItem: PlacedFurniture | null;
  onUpdateItem: (updated: PlacedFurniture) => void;
  onRemoveItem: (instanceId: string) => void;
  onDeselect: () => void;
}

export const ARObjectSheet: React.FC<ARObjectSheetProps> = ({
  selectedItem,
  onUpdateItem,
  onRemoveItem,
  onDeselect,
}) => {
  if (!selectedItem) return null;

  const catalogItem = FURNITURE_CATALOG.find((f) => f.type === selectedItem.type);

  const handleRotate = (delta: number) => {
    onUpdateItem({
      ...selectedItem,
      rotationY: selectedItem.rotationY + delta,
    });
  };

  const handleScale = (factor: number) => {
    const newScale = Math.max(0.7, Math.min(1.4, selectedItem.scale * factor));
    onUpdateItem({
      ...selectedItem,
      scale: newScale,
    });
  };

  return (
    <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-40 w-full max-w-md px-4 pointer-events-auto select-none animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="bg-[#0A0B0F]/95 backdrop-blur-xl border border-[#E8E3DA]/20 p-5 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[0.5625rem] tracking-[0.24em] font-mono uppercase text-[#96674C]">
              ANCHORED OBJECT
            </span>
            <h3 className="font-serif text-2xl text-[#E8E3DA] font-light leading-tight">
              {selectedItem.name}
            </h3>
            <p className="text-[0.5625rem] font-mono text-[#8C8B88] uppercase mt-0.5">
              {selectedItem.designer} • {selectedItem.dimensions}
            </p>
          </div>
          <button
            onClick={onDeselect}
            className="text-[#8C8B88] hover:text-[#E8E3DA] text-xs font-mono cursor-pointer"
          >
            [✕]
          </button>
        </div>

        {/* Fabric Swatches */}
        {catalogItem?.availableFabrics && catalogItem.availableFabrics.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-[#E8E3DA]/10">
            <span className="text-[0.5625rem] tracking-[0.2em] font-mono uppercase text-[#8C8B88]">
              UPHOLSTERY WEAVE
            </span>
            <div className="grid grid-cols-3 gap-2">
              {catalogItem.availableFabrics.map((fab) => (
                <button
                  key={fab.id}
                  onClick={() => onUpdateItem({ ...selectedItem, fabricId: fab.id })}
                  className={`p-1.5 border text-center transition-all cursor-pointer ${
                    selectedItem.fabricId === fab.id
                      ? "border-[#E8E3DA] bg-white/[0.08]"
                      : "border-white/10 bg-[#0E1015]"
                  }`}
                >
                  <span
                    className="w-3 h-3 mx-auto block mb-1"
                    style={{ backgroundColor: fab.color }}
                  />
                  <span className="text-[0.5625rem] text-[#E8E3DA] block truncate">
                    {fab.name.split(" ")[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Rotate & Scale Actions */}
        <div className="grid grid-cols-4 gap-2 pt-2 border-t border-[#E8E3DA]/10">
          <button
            onClick={() => handleRotate(Math.PI / 8)}
            className="py-2 bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-[0.5625rem] font-mono tracking-widest text-[#D1C5B1] uppercase flex items-center justify-center gap-1 cursor-pointer"
          >
            <RotateCw className="w-3 h-3" />
            <span>+22°</span>
          </button>
          <button
            onClick={() => handleRotate(-Math.PI / 8)}
            className="py-2 bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-[0.5625rem] font-mono tracking-widest text-[#D1C5B1] uppercase flex items-center justify-center gap-1 cursor-pointer"
          >
            <RotateCw className="w-3 h-3 -scale-x-100" />
            <span>-22°</span>
          </button>
          <button
            onClick={() => handleScale(1.08)}
            className="py-2 bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-[0.5625rem] font-mono tracking-widest text-[#D1C5B1] uppercase cursor-pointer"
          >
            SCALE +
          </button>
          <button
            onClick={() => handleScale(0.92)}
            className="py-2 bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-[0.5625rem] font-mono tracking-widest text-[#D1C5B1] uppercase cursor-pointer"
          >
            SCALE -
          </button>
        </div>

        {/* Remove Object */}
        <button
          onClick={() => onRemoveItem(selectedItem.instanceId)}
          className="w-full py-2.5 text-center text-[0.5625rem] tracking-[0.2em] font-mono uppercase text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-red-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          <span>REMOVE FROM ROOM</span>
        </button>
      </div>
    </div>
  );
};
