"use client";

import React, { useState, useEffect } from "react";
import {
  StudioDesignState,
  INITIAL_STUDIO_STATE,
  RESIDENCES,
  PlacedFurniture,
  FURNITURE_CATALOG,
} from "./types";
import { ThreeRoomCanvas } from "./three-room-canvas";
import { LeftDesignPanel } from "./left-design-panel";
import { ObjectInspector } from "./object-inspector";
import {
  Undo2,
  Redo2,
  Save,
  RotateCcw,
  Sparkles,
  Camera,
  X,
  Compass,
  Check,
} from "lucide-react";
import { getProduct, productToPlacedFurniture, productForStudioType } from "@/catalog";
import type { SpatialIntent } from "@/catalog";
import { DesignInsightPanel } from "./design-insight-panel";

interface SpatialStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchAR?: () => void;
  handoff?: SpatialIntent | null;
  onHandoffConsumed?: () => void;
}

export const SpatialStudioModal: React.FC<SpatialStudioModalProps> = ({
  isOpen,
  onClose,
  onLaunchAR,
  handoff,
  onHandoffConsumed,
}) => {
  // Main Studio State
  const [state, setState] = useState<StudioDesignState>(INITIAL_STUDIO_STATE);
  // Undo / Redo history stacks
  const [history, setHistory] = useState<StudioDesignState[]>([]);
  const [future, setFuture] = useState<StudioDesignState[]>([]);

  const [arModalOpen, setArModalOpen] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [sourceOpen, setSourceOpen] = useState(false);

  // Restore saved design from localStorage if available
  useEffect(() => {
    try {
      const saved = localStorage.getItem("vero_saved_studio_design");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.furniture) {
          setState(parsed);
        }
      }
    } catch {
      // Graceful fallback if localStorage is unavailable
    }
  }, []);

  useEffect(() => {
    if (!isOpen || !handoff?.productId) return;
    const product = getProduct(handoff.productId);
    if (!product) {
      onHandoffConsumed?.();
      return;
    }

    if (product.veroMaterialId) {
      if (product.family === "floor") {
        pushStateUpdate({ floorMaterialId: product.veroMaterialId });
      } else {
        pushStateUpdate({ wallMaterialId: product.veroMaterialId });
      }
      setSaveToast(`APPLIED: ${product.name}`);
      setTimeout(() => setSaveToast(null), 3200);
    } else if (product.studioType) {
      const piece = productToPlacedFurniture(product, {
        instanceId: `furn-${Date.now()}`,
        variantId: handoff.variantId,
      });
      if (piece) {
        setHistory((prev) => [...prev.slice(-15), state]);
        setFuture([]);
        setState((curr) => ({
          ...curr,
          furniture: [...curr.furniture, piece],
          selectedInstanceId: piece.instanceId,
        }));
        setSaveToast(`PLACED: ${product.name}`);
        setTimeout(() => setSaveToast(null), 3200);
      }
    }
    onHandoffConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, handoff?.productId, handoff?.variantId]);

  // Update State with Undo Recording
  const pushStateUpdate = (partial: Partial<StudioDesignState>) => {
    setHistory((prev) => [...prev.slice(-15), state]);
    setFuture([]);
    setState((curr) => ({ ...curr, ...partial }));
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setFuture((prev) => [state, ...prev]);
    setHistory((prev) => prev.slice(0, prev.length - 1));
    setState(previous);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setHistory((prev) => [...prev, state]);
    setFuture((prev) => prev.slice(1));
    setState(next);
  };

  // Add Furniture Object
  const handleAddFurniture = (type: string) => {
    const catalogItem = FURNITURE_CATALOG.find((f) => f.type === type);
    if (!catalogItem) return;

    const mapped = productForStudioType(type);
    const fromProduct = mapped
      ? productToPlacedFurniture(mapped, { instanceId: `furn-${Date.now()}` })
      : null;

    const newInstanceId = `furn-${Date.now()}`;
    const newPiece: PlacedFurniture = fromProduct ?? {
      instanceId: newInstanceId,
      type: catalogItem.type,
      name: catalogItem.name,
      category: catalogItem.category,
      position: [(Math.random() - 0.5) * 2.5, 0, (Math.random() - 0.5) * 2.5],
      rotationY: (Math.random() - 0.5) * Math.PI,
      scale: 1,
      fabricId: catalogItem.availableFabrics?.[0]?.id,
      frameId: catalogItem.availableFrames?.[0]?.id,
      designer: catalogItem.designer,
      dimensions: catalogItem.dimensions,
      price: catalogItem.price,
      productId: mapped?.id,
    };

    pushStateUpdate({
      furniture: [...state.furniture, newPiece],
      selectedInstanceId: newPiece.instanceId,
    });
  };

  // Update specific furniture item
  const handleUpdateFurnitureItem = (updated: PlacedFurniture) => {
    const newFurnitureList = state.furniture.map((f) =>
      f.instanceId === updated.instanceId ? updated : f
    );
    pushStateUpdate({ furniture: newFurnitureList });
  };

  // Update furniture transform from 3D drag
  const handleUpdateFurnitureTransform = (
    id: string,
    position: [number, number, number],
    rotationY: number
  ) => {
    setState((curr) => ({
      ...curr,
      furniture: curr.furniture.map((f) =>
        f.instanceId === id ? { ...f, position, rotationY } : f
      ),
    }));
  };

  // Remove furniture item
  const handleRemoveFurnitureItem = (instanceId: string) => {
    pushStateUpdate({
      furniture: state.furniture.filter((f) => f.instanceId !== instanceId),
      selectedInstanceId: null,
    });
  };

  // Save Design
  const handleSaveDesign = () => {
    try {
      localStorage.setItem("vero_saved_studio_design", JSON.stringify(state));
      setSaveToast(`SAVED: "${state.designName}"`);
      setTimeout(() => setSaveToast(null), 3500);
    } catch {
      setSaveToast("DESIGN PRESERVED LOCALLY");
      setTimeout(() => setSaveToast(null), 3500);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#07080E] text-[#E8E3DA] select-none">
      {/* =========================================================================
          TOP STUDIO CONTROL BAR (Brand, Residence, Design Name, History, Save, Exit)
          ========================================================================= */}
      <header className="h-16 px-6 md:px-10 border-b border-[#E8E3DA]/10 bg-[#07080E]/95 backdrop-blur-md flex items-center justify-between z-30">
        {/* Left: Brand & Residence Switcher */}
        <div className="flex items-center gap-6">
          <div className="flex items-center">
            <span className="text-sm tracking-[0.32em] font-sans font-medium text-[#E8E3DA] uppercase">
              VÉRO
            </span>
            <span className="ml-3 w-1.5 h-1.5 rounded-full bg-[#96674C]" />
            <span className="ml-3 hidden sm:inline text-[0.625rem] tracking-[0.24em] font-mono text-[#8C8B88] uppercase">
              SPATIAL STUDIO
            </span>
          </div>

          <span className="hidden md:inline text-white/20">|</span>

          {/* Active Residence Selector */}
          <div className="hidden md:flex items-center gap-2">
            {RESIDENCES.map((res) => (
              <button
                key={res.id}
                onClick={() => {
                  if (res.isReady) {
                    pushStateUpdate({ residenceId: res.id });
                  } else {
                    setSaveToast(`${res.name}: ARCHITECTURAL SCAN IN PROGRESS`);
                    setTimeout(() => setSaveToast(null), 3000);
                  }
                }}
                className={`px-2.5 py-1 text-[0.5625rem] tracking-[0.2em] font-mono uppercase transition-all cursor-pointer ${
                  state.residenceId === res.id
                    ? "bg-[#161820] text-[#E8E3DA] border border-[#E8E3DA]/30"
                    : "text-[#8C8B88] hover:text-[#D1C5B1] border border-transparent"
                }`}
              >
                <span>{res.name.split(" ")[0]}</span>
                {!res.isReady && (
                  <span className="ml-1 text-[0.5rem] text-[#96674C]">PREVIEW</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Center: Design Name Input */}
        <div className="hidden lg:flex items-center gap-3">
          <span className="text-[0.5625rem] tracking-[0.2em] font-mono text-[#8C8B88] uppercase">
            DESIGN:
          </span>
          <input
            type="text"
            value={state.designName}
            onChange={(e) => setState({ ...state, designName: e.target.value })}
            className="bg-transparent border-b border-white/20 focus:border-[#E8E3DA] text-xs font-serif text-[#E8E3DA] tracking-wide outline-none px-1 py-0.5 w-56 text-center"
            placeholder="Name your spatial design"
          />
        </div>

        {/* Right: Undo / Redo, Save, Exit */}
        <div className="flex items-center gap-3">
          <div className="flex items-center border border-white/10">
            <button
              onClick={handleUndo}
              disabled={history.length === 0}
              className="p-2 text-[#8C8B88] hover:text-[#E8E3DA] disabled:opacity-30 disabled:hover:text-[#8C8B88] transition-colors cursor-pointer"
              title="Undo design change"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <span className="w-[1px] h-4 bg-white/10" />
            <button
              onClick={handleRedo}
              disabled={future.length === 0}
              className="p-2 text-[#8C8B88] hover:text-[#E8E3DA] disabled:opacity-30 disabled:hover:text-[#8C8B88] transition-colors cursor-pointer"
              title="Redo design change"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={handleSaveDesign}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/15 text-[0.5625rem] tracking-[0.2em] font-mono uppercase text-[#D1C5B1] hover:text-[#E8E3DA] transition-all cursor-pointer"
          >
            <Save className="w-3 h-3 text-[#96674C]" />
            <span>SAVE DESIGN</span>
          </button>

          <button
            onClick={onClose}
            className="p-2 text-[#8C8B88] hover:text-[#E8E3DA] transition-colors cursor-pointer"
            aria-label="Exit Studio"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* =========================================================================
          MAIN WORKSPACE (Left Design Panel + Center 3D Room + Right Object Inspector)
          ========================================================================= */}
      <div className="relative flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* LEFT PANEL */}
        <LeftDesignPanel
          state={state}
          onUpdateState={pushStateUpdate}
          onAddFurniture={handleAddFurniture}
        />

        {/* CENTER: 3D THREE.JS ARCHITECTURAL VIEWPORT */}
        <main className="relative flex-1 h-[50vh] lg:h-full overflow-hidden bg-[#07080E]">
          <ThreeRoomCanvas
            state={state}
            onSelectFurniture={(id) => setState((curr) => ({ ...curr, selectedInstanceId: id }))}
            onUpdateFurnitureTransform={handleUpdateFurnitureTransform}
          />

          {/* VÉRO DESIGN INTELLIGENCE PANEL (Desktop Floating / Mobile Collapsible) */}
          <div className="absolute top-4 left-4 z-20 max-w-sm w-full hidden sm:block">
            <DesignInsightPanel
              context={{
                furnitureTypes: state.furniture.map((f) => f.type),
                wallMaterialId: state.wallMaterialId,
                floorMaterialId: state.floorMaterialId,
                lightMode: state.lightMode,
              }}
              onAddPiece={handleAddFurniture}
              onApplyPreset={(wallId, floorId) => {
                pushStateUpdate({
                  wallMaterialId: wallId,
                  floorMaterialId: floorId,
                });
                setSaveToast("APPLIED DESIGN PRESET");
                setTimeout(() => setSaveToast(null), 3000);
              }}
            />
          </div>

          {/* Minimal Floating Camera Modes Controls (Explore / Design / Focus) */}
          <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1 p-1 bg-[#07080E]/80 backdrop-blur-md border border-white/10">
            {(["explore", "design", "focus"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setState((curr) => ({ ...curr, cameraMode: mode }))}
                className={`px-3 py-1 text-[0.5625rem] tracking-[0.2em] font-mono uppercase transition-all cursor-pointer ${
                  state.cameraMode === mode
                    ? "bg-[#E8E3DA] text-[#07080E] font-medium"
                    : "text-[#8C8B88] hover:text-[#E8E3DA]"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </main>

        {/* RIGHT PANEL: OBJECT INSPECTOR */}
        <ObjectInspector
          state={state}
          onUpdateFurnitureItem={handleUpdateFurnitureItem}
          onRemoveFurnitureItem={handleRemoveFurnitureItem}
          onDeselect={() => setState((curr) => ({ ...curr, selectedInstanceId: null }))}
          onOpenARModal={() => {
            if (onLaunchAR) {
              onLaunchAR();
            } else {
              setArModalOpen(true);
            }
          }}
        />
      </div>

      {/* MOBILE DESIGN INTELLIGENCE BOTTOM SHEET */}
      <div className="block sm:hidden border-t border-white/10">
        <DesignInsightPanel
          isMobileDrawer={true}
          context={{
            furnitureTypes: state.furniture.map((f) => f.type),
            wallMaterialId: state.wallMaterialId,
            floorMaterialId: state.floorMaterialId,
            lightMode: state.lightMode,
          }}
          onAddPiece={handleAddFurniture}
          onApplyPreset={(wallId, floorId) => {
            pushStateUpdate({
              wallMaterialId: wallId,
              floorMaterialId: floorId,
            });
            setSaveToast("APPLIED DESIGN PRESET");
            setTimeout(() => setSaveToast(null), 3000);
          }}
        />
      </div>

      {/* =========================================================================
          SAVE TOAST NOTIFICATION
          ========================================================================= */}
      {saveToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#111216] border border-[#E8E3DA]/30 px-6 py-2.5 text-[0.625rem] tracking-[0.24em] font-mono text-[#E8E3DA] uppercase shadow-2xl flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-[#96674C]" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* =========================================================================
          AR PREPARATION / COMING SOON MODAL
          ========================================================================= */}
      {arModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-300">
          <div className="max-w-md w-full bg-[#0D0E12] border border-[#E8E3DA]/20 p-8 space-y-6 relative shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8E3DA]/10">
              <span className="text-[0.625rem] tracking-[0.28em] font-mono uppercase text-[#96674C]">
                AUGMENTED REALITY RUNTIME
              </span>
              <button
                onClick={() => setArModalOpen(false)}
                className="text-[#8C8B88] hover:text-[#E8E3DA] text-xs font-mono cursor-pointer"
              >
                [✕]
              </button>
            </div>

            <div className="space-y-3">
              <h3 className="font-serif text-3xl text-[#E8E3DA] font-light">
                View in Your Physical Space.
              </h3>
              <p className="text-xs text-[#8C8B88] leading-relaxed tracking-wide">
                Your current configuration (<span className="text-[#D1C5B1] font-mono">{state.designName}</span> with {state.furniture.length} placed pieces) is serialized and prepared for spatial projection.
              </p>
            </div>

            <div className="p-4 bg-white/[0.02] border border-white/10 space-y-2 text-[0.625rem] font-mono uppercase text-[#8C8B88]">
              <div className="flex justify-between">
                <span>SCENE FORMAT:</span>
                <span className="text-[#E8E3DA]">USDZ / GLTF 2.0 PORTABLE</span>
              </div>
              <div className="flex justify-between">
                <span>ANCHOR CALIBRATION:</span>
                <span className="text-[#E8E3DA]">FLOOR PLANE LIDAR READY</span>
              </div>
              <div className="flex justify-between">
                <span>STATUS:</span>
                <span className="text-[#96674C]">PREVIEW — PART 4 DEPLOYMENT</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setArModalOpen(false)}
                className="w-full py-3.5 text-center text-xs tracking-[0.22em] font-mono uppercase bg-[#E8E3DA] text-[#07080E] font-medium hover:bg-white transition-all cursor-pointer"
              >
                RETURN TO SPATIAL STUDIO
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
