"use client";

import React from "react";
import {
  StudioDesignState,
  PlacedFurniture,
  FURNITURE_CATALOG,
} from "./types";
import { Trash2, RotateCw, Move, Sparkles, ExternalLink } from "lucide-react";

interface ObjectInspectorProps {
  state: StudioDesignState;
  onUpdateFurnitureItem: (updated: PlacedFurniture) => void;
  onRemoveFurnitureItem: (instanceId: string) => void;
  onDeselect: () => void;
  onOpenARModal: () => void;
}

export const ObjectInspector: React.FC<ObjectInspectorProps> = ({
  state,
  onUpdateFurnitureItem,
  onRemoveFurnitureItem,
  onDeselect,
  onOpenARModal,
}) => {
  const selected = state.furniture.find(
    (f) => f.instanceId === state.selectedInstanceId
  );

  if (!selected) {
    return (
      <aside className="hidden lg:flex w-72 xl:w-80 flex-col bg-[#0A0B0F]/90 backdrop-blur-xl border-l border-[#E8E3DA]/10 text-[#E8E3DA] p-6 justify-between select-none">
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#E8E3DA]/10">
            <span className="text-[0.625rem] tracking-[0.24em] uppercase font-mono text-[#8C8B88]">
              SPATIAL METADATA
            </span>
            <span className="text-[0.5625rem] tracking-[0.16em] uppercase text-[#96674C] font-mono">
              STANDBY
            </span>
          </div>

          <div className="space-y-3 pt-6 text-center">
            <p className="font-serif text-lg text-[#E8E3DA] font-light">
              Select an Architectural Element
            </p>
            <p className="text-xs text-[#8C8B88] font-sans tracking-wide leading-relaxed">
              Click any placed furniture piece or surface in the 3D room to inspect provenance, calibrate tactile finishes, rotate orientation, or reposition spatial anchors.
            </p>
          </div>
        </div>

        {/* VIEW IN MY SPACE AR PREVIEW BUTTON */}
        <div className="pt-6 border-t border-[#E8E3DA]/10 space-y-3">
          <button
            onClick={onOpenARModal}
            className="w-full py-3.5 px-4 bg-white/[0.04] hover:bg-[#E8E3DA] hover:text-[#07080E] border border-white/15 text-[0.625rem] tracking-[0.24em] font-mono uppercase transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>VIEW IN MY SPACE →</span>
          </button>
          <p className="text-[0.5625rem] text-[#8C8B88] font-mono text-center tracking-wider uppercase">
            CALIBRATED FOR WEBKIT SPATIAL CAMERA
          </p>
        </div>
      </aside>
    );
  }

  // Catalog definition
  const catalogItem = FURNITURE_CATALOG.find((f) => f.type === selected.type);

  // Position adjustments
  const handleRotate = (angleDelta: number) => {
    onUpdateFurnitureItem({
      ...selected,
      rotationY: selected.rotationY + angleDelta,
    });
  };

  const handleNudge = (dx: number, dz: number) => {
    onUpdateFurnitureItem({
      ...selected,
      position: [
        Math.max(-4, Math.min(4, selected.position[0] + dx)),
        selected.position[1],
        Math.max(-4, Math.min(4, selected.position[2] + dz)),
      ],
    });
  };

  return (
    <aside className="w-full lg:w-72 xl:w-80 flex flex-col bg-[#0A0B0F]/90 backdrop-blur-xl border-t lg:border-t-0 lg:border-l border-[#E8E3DA]/10 text-[#E8E3DA] p-6 justify-between select-none max-h-[45vh] lg:max-h-full overflow-y-auto">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E8E3DA]/10">
          <span className="text-[0.625rem] tracking-[0.24em] uppercase font-mono text-[#96674C]">
            ACTIVE SELECTION
          </span>
          <button
            onClick={onDeselect}
            className="text-[0.5625rem] tracking-[0.16em] uppercase text-[#8C8B88] hover:text-[#E8E3DA] font-mono cursor-pointer"
          >
            DESELECT [✕]
          </button>
        </div>

        {/* Piece Name & Provenance */}
        <div className="space-y-1">
          <h3 className="font-serif text-2xl text-[#E8E3DA] font-light leading-tight">
            {selected.name}
          </h3>
          <p className="text-[0.625rem] tracking-[0.2em] font-mono text-[#D1C5B1] uppercase">
            {selected.designer}
          </p>
          <div className="text-[0.6875rem] font-mono text-[#96674C] pt-1">
            {selected.price}
          </div>
        </div>

        {/* Specifications */}
        <div className="grid grid-cols-2 gap-3 p-3 bg-white/[0.02] border border-white/5 text-[0.5625rem] tracking-wider font-mono">
          <div>
            <span className="text-[#8C8B88] block">DIMENSIONS</span>
            <span className="text-[#E8E3DA] truncate block">{selected.dimensions}</span>
          </div>
          <div>
            <span className="text-[#8C8B88] block">SPATIAL COORD</span>
            <span className="text-[#E8E3DA] block">
              X:{selected.position[0].toFixed(1)} Z:{selected.position[2].toFixed(1)}
            </span>
          </div>
        </div>

        {/* Fabric Swatches (if available) */}
        {catalogItem?.availableFabrics && catalogItem.availableFabrics.length > 0 && (
          <div className="space-y-2">
            <span className="text-[0.5625rem] tracking-[0.2em] uppercase font-mono text-[#8C8B88] block">
              UPHOLSTERY WEAVE
            </span>
            <div className="grid grid-cols-3 gap-2">
              {catalogItem.availableFabrics.map((fab) => (
                <button
                  key={fab.id}
                  onClick={() =>
                    onUpdateFurnitureItem({
                      ...selected,
                      fabricId: fab.id,
                    })
                  }
                  className={`p-2 border text-center transition-all cursor-pointer ${
                    selected.fabricId === fab.id
                      ? "border-[#E8E3DA] bg-white/[0.06]"
                      : "border-white/10 hover:border-white/20 bg-[#0E1015]"
                  }`}
                >
                  <span
                    className="w-3 h-3 mx-auto block mb-1"
                    style={{ backgroundColor: fab.color }}
                  />
                  <span className="text-[0.5625rem] text-[#E8E3DA] block truncate font-sans">
                    {fab.name.split(" ")[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Frame / Base Materials (if available) */}
        {catalogItem?.availableFrames && catalogItem.availableFrames.length > 0 && (
          <div className="space-y-2">
            <span className="text-[0.5625rem] tracking-[0.2em] uppercase font-mono text-[#8C8B88] block">
              FRAME / SUBSTRUCTURE
            </span>
            <div className="grid grid-cols-3 gap-2">
              {catalogItem.availableFrames.map((frame) => (
                <button
                  key={frame.id}
                  onClick={() =>
                    onUpdateFurnitureItem({
                      ...selected,
                      frameId: frame.id,
                    })
                  }
                  className={`p-2 border text-center transition-all cursor-pointer ${
                    selected.frameId === frame.id
                      ? "border-[#E8E3DA] bg-white/[0.06]"
                      : "border-white/10 hover:border-white/20 bg-[#0E1015]"
                  }`}
                >
                  <span
                    className="w-3 h-3 mx-auto block mb-1"
                    style={{ backgroundColor: frame.color }}
                  />
                  <span className="text-[0.5625rem] text-[#E8E3DA] block truncate font-sans">
                    {frame.name.split(" ")[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Spatial Transform Controls (Rotate & Nudge) */}
        <div className="space-y-2 pt-2 border-t border-[#E8E3DA]/10">
          <span className="text-[0.5625rem] tracking-[0.2em] uppercase font-mono text-[#8C8B88] block">
            ORIENTATION & NUDGE
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleRotate(Math.PI / 8)}
              className="py-2 px-3 bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-[0.5625rem] font-mono tracking-widest text-[#D1C5B1] uppercase flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCw className="w-3 h-3" />
              <span>ROTATE +22.5°</span>
            </button>
            <button
              onClick={() => handleRotate(-Math.PI / 8)}
              className="py-2 px-3 bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-[0.5625rem] font-mono tracking-widest text-[#D1C5B1] uppercase flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCw className="w-3 h-3 -scale-x-100" />
              <span>ROTATE -22.5°</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1.5 pt-1">
            <button
              onClick={() => handleNudge(0, -0.2)}
              className="py-1.5 bg-white/[0.02] hover:bg-white/[0.06] border border-white/10 text-[0.5625rem] font-mono text-center cursor-pointer"
              title="Move North"
            >
              ↑ N
            </button>
            <button
              onClick={() => handleNudge(0, 0.2)}
              className="py-1.5 bg-white/[0.02] hover:bg-white/[0.06] border border-white/10 text-[0.5625rem] font-mono text-center cursor-pointer"
              title="Move South"
            >
              ↓ S
            </button>
            <button
              onClick={() => handleNudge(-0.2, 0)}
              className="py-1.5 bg-white/[0.02] hover:bg-white/[0.06] border border-white/10 text-[0.5625rem] font-mono text-center cursor-pointer"
              title="Move West"
            >
              ← W
            </button>
            <button
              onClick={() => handleNudge(0.2, 0)}
              className="py-1.5 bg-white/[0.02] hover:bg-white/[0.06] border border-white/10 text-[0.5625rem] font-mono text-center cursor-pointer"
              title="Move East"
            >
              → E
            </button>
          </div>
        </div>
      </div>

      {/* Remove Object & AR Trigger */}
      <div className="pt-6 border-t border-[#E8E3DA]/10 space-y-2.5">
        <button
          onClick={() => onRemoveFurnitureItem(selected.instanceId)}
          className="w-full py-2.5 text-center text-[0.5625rem] tracking-[0.2em] font-mono uppercase text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-red-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          <span>REMOVE FROM SPACE</span>
        </button>

        <button
          onClick={onOpenARModal}
          className="w-full py-3 px-4 bg-white/[0.04] hover:bg-[#E8E3DA] hover:text-[#07080E] border border-white/15 text-[0.625rem] tracking-[0.24em] font-mono uppercase transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>VIEW IN MY SPACE →</span>
        </button>
      </div>
    </aside>
  );
};
