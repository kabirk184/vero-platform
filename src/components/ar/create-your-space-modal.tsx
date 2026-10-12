"use client";

import React, { useState, useEffect } from "react";
import {
  PlacedFurniture,
  FURNITURE_CATALOG,
  INITIAL_STUDIO_STATE,
} from "../studio/types";
import { ARViewportCanvas } from "./ar-viewport-canvas";
import { ARBottomControls } from "./ar-bottom-controls";
import { ARObjectSheet } from "./ar-object-sheet";
import { PhotoRoomEditor } from "./photo-room-editor";
import { checkARCapabilities, ARCapabilityResult } from "./capabilities";
import { X, Check, Laptop, Smartphone, Camera } from "lucide-react";
import { getProduct, productToPlacedFurniture } from "@/catalog";
import type { SpatialIntent } from "@/catalog";

interface CreateYourSpaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenShowroom: () => void;
  handoff?: SpatialIntent | null;
  onHandoffConsumed?: () => void;
}

export const CreateYourSpaceModal: React.FC<CreateYourSpaceModalProps> = ({
  isOpen,
  onClose,
  onOpenShowroom,
  handoff,
  onHandoffConsumed,
}) => {
  const [capabilities, setCapabilities] = useState<ARCapabilityResult | null>(null);
  const [hasStartedCamera, setHasStartedCamera] = useState<boolean>(false);
  const [photoFeedUrl, setPhotoFeedUrl] = useState<string | null>(null);

  // AR Placed Furniture list
  const [arFurniture, setArFurniture] = useState<PlacedFurniture[]>([]);
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const [selectedWallMaterialId, setSelectedWallMaterialId] = useState<string | null>(null);

  // Placement mode
  const [isPlacementMode, setIsPlacementMode] = useState<boolean>(false);
  const [placingPieceType, setPlacingPieceType] = useState<string | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Inspect capabilities on open
  useEffect(() => {
    if (isOpen) {
      checkARCapabilities().then((caps) => {
        setCapabilities(caps);
        // Automatically request camera if on mobile device
        if (caps.isMobileDevice && caps.hasMediaDevices) {
          setHasStartedCamera(true);
        }
      });

      // Restore saved AR room design if available
      try {
        const savedAR = localStorage.getItem("vero_saved_ar_space");
        if (savedAR) {
          const parsed = JSON.parse(savedAR);
          if (Array.isArray(parsed.furniture)) setArFurniture(parsed.furniture);
          if (parsed.wallMaterialId) setSelectedWallMaterialId(parsed.wallMaterialId);
        } else {
          // Default initial single piece for immediate satisfaction
          const defaultSofa = INITIAL_STUDIO_STATE.furniture[0];
          setArFurniture([
            {
              ...defaultSofa,
              position: [0, 0, -1.8],
            },
          ]);
        }
      } catch {
        // Fallback
      }
    }
  }, [isOpen]);

  // Consume product handoff — place the product into AR
  useEffect(() => {
    if (!isOpen || !handoff?.productId) return;
    const product = getProduct(handoff.productId);
    if (!product) {
      onHandoffConsumed?.();
      return;
    }
    if (product.studioType) {
      const piece = productToPlacedFurniture(product, {
        instanceId: `ar-${Date.now()}`,
        position: [0, 0, -1.8],
        variantId: handoff.variantId,
      });
      if (piece) {
        setArFurniture((prev) => [...prev, piece]);
        setSelectedInstanceId(piece.instanceId);
        showToast(`PLACED: ${product.name}`);
      }
    } else if (product.veroMaterialId) {
      setSelectedWallMaterialId(product.veroMaterialId);
      showToast(`APPLIED: ${product.name}`);
    }
    onHandoffConsumed?.();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, handoff]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Start placing an object
  const handleStartPlacingFurniture = (type: string) => {
    setIsPlacementMode(true);
    setPlacingPieceType(type);
    showToast(`POINT PHONE AT FLOOR AND TAP TO PLACE ${type.toUpperCase()}`);
  };

  // Place object on detected surface
  const handlePlaceAtSurface = (position: [number, number, number]) => {
    if (!placingPieceType) return;
    const catalogItem = FURNITURE_CATALOG.find((f) => f.type === placingPieceType);
    if (!catalogItem) return;

    const newId = `ar-${Date.now()}`;
    const newPiece: PlacedFurniture = {
      instanceId: newId,
      type: catalogItem.type,
      name: catalogItem.name,
      category: catalogItem.category,
      position,
      rotationY: 0,
      scale: 1,
      fabricId: catalogItem.availableFabrics?.[0]?.id,
      frameId: catalogItem.availableFrames?.[0]?.id,
      designer: catalogItem.designer,
      dimensions: catalogItem.dimensions,
      price: catalogItem.price,
    };

    setArFurniture((prev) => [...prev, newPiece]);
    setSelectedInstanceId(newId);
    setIsPlacementMode(false);
    setPlacingPieceType(null);
    showToast(`PLACED: ${catalogItem.name}`);
  };

  // Update placed object
  const handleUpdateFurnitureItem = (updated: PlacedFurniture) => {
    setArFurniture((prev) =>
      prev.map((f) => (f.instanceId === updated.instanceId ? updated : f))
    );
  };

  // Remove object
  const handleRemoveFurnitureItem = (instanceId: string) => {
    setArFurniture((prev) => prev.filter((f) => f.instanceId !== instanceId));
    setSelectedInstanceId(null);
    showToast("REMOVED OBJECT FROM ROOM");
  };

  // Save room design
  const handleSaveARDesign = () => {
    try {
      const payload = {
        furniture: arFurniture,
        wallMaterialId: selectedWallMaterialId,
        timestamp: new Date().toISOString(),
      };
      localStorage.setItem("vero_saved_ar_space", JSON.stringify(payload));
      showToast("SPACE CONFIGURATION SAVED");
    } catch {
      showToast("PRESERVED LOCALLY");
    }
  };

  if (!isOpen) return null;

  // ─── PHOTO MODE: Use 2D canvas editor instead of Three.js ───────────────────
  if (photoFeedUrl) {
    return (
      <PhotoRoomEditor
        photoUrl={photoFeedUrl}
        onClose={() => {
          setPhotoFeedUrl(null);
          onClose();
        }}
      />
    );
  }

  const selectedItem = arFurniture.find((f) => f.instanceId === selectedInstanceId) || null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black text-[#E8E3DA] select-none">
      {/* =========================================================================
          TOP RESTYLING & STATUS BAR
          ========================================================================= */}
      <header className="absolute top-0 left-0 right-0 z-40 h-16 px-6 flex items-center justify-between pointer-events-none">
        {/* Brand & Mode */}
        <div className="flex items-center gap-3 bg-[#07080E]/75 backdrop-blur-md px-4 py-2 border border-white/10 pointer-events-auto">
          <span className="text-xs tracking-[0.32em] font-sans font-medium text-[#E8E3DA] uppercase">
            VÉRO
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#96674C]" />
          <span className="text-[0.5625rem] tracking-[0.24em] font-mono text-[#D1C5B1] uppercase">
            YOUR PHYSICAL SPACE
          </span>
        </div>

        {/* Exit AR */}
        <button
          onClick={onClose}
          className="p-2.5 bg-[#07080E]/75 backdrop-blur-md border border-white/10 text-[#8C8B88] hover:text-[#E8E3DA] transition-colors pointer-events-auto cursor-pointer"
          aria-label="Exit Spatial Mode"
        >
          <X className="w-5 h-5" />
        </button>
      </header>

      {/* =========================================================================
          DESKTOP GUIDANCE INTRO / CALIBRATION SCREEN (IF DESKTOP WITHOUT CAMERA)
          ========================================================================= */}
      {!hasStartedCamera && !photoFeedUrl && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-6 bg-[#07080E]/95 backdrop-blur-xl">
          <div className="max-w-md w-full bg-[#0D0E12] border border-[#E8E3DA]/20 p-8 space-y-6 text-center shadow-2xl">
            <div className="flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-[#96674C] animate-ping" />
            </div>

            <div className="space-y-2">
              <span className="text-[0.625rem] tracking-[0.28em] font-mono uppercase text-[#96674C]">
                CREATE YOUR SPACE
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#E8E3DA] font-light leading-tight">
                Bring VÉRO into the room you are standing in.
              </h2>
              <p className="text-xs text-[#8C8B88] leading-relaxed tracking-wider">
                Preview furniture, materials, and spatial proportions calibrated to your real floor.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                onClick={() => setHasStartedCamera(true)}
                className="w-full py-4 bg-[#E8E3DA] text-[#07080E] text-xs font-mono tracking-[0.24em] uppercase font-medium hover:bg-white transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4" />
                <span>START WITH CAMERA →</span>
              </button>

              <label className="w-full py-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/15 text-xs font-mono tracking-[0.24em] uppercase text-[#D1C5B1] transition-all cursor-pointer flex items-center justify-center gap-2">
                <span>UPLOAD ROOM PHOTO →</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setPhotoFeedUrl(URL.createObjectURL(file));
                  }}
                  className="hidden"
                />
              </label>

              <button
                onClick={() => {
                  onClose();
                  onOpenShowroom();
                }}
                className="w-full py-3 text-[0.625rem] font-mono tracking-[0.2em] uppercase text-[#8C8B88] hover:text-[#E8E3DA] transition-all cursor-pointer"
              >
                EXPLORE 3D SHOWROOM INSTEAD →
              </button>
            </div>

            <div className="pt-4 border-t border-[#E8E3DA]/10 flex items-center justify-between text-[0.5625rem] font-mono uppercase text-[#8C8B88]">
              <span>DEVICE: {capabilities?.isMobileDevice ? "MOBILE PHONE" : "DESKTOP BROWSER"}</span>
              <span>FLOOR PLANE CALIBRATION</span>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          REAL AR VIEWPORT CANVAS (CAMERA FEED + 3D OVERLAY)
          ========================================================================= */}
      <main className="relative flex-1 w-full h-full overflow-hidden">
        <ARViewportCanvas
          furniture={arFurniture}
          selectedInstanceId={selectedInstanceId}
          selectedWallMaterialId={selectedWallMaterialId}
          onSelectFurniture={(id) => setSelectedInstanceId(id)}
          onPlaceAtSurface={handlePlaceAtSurface}
          isPlacementMode={isPlacementMode}
          selectedPieceTypeToPlace={placingPieceType}
          usePhotoFeed={photoFeedUrl}
        />

        {/* Selected AR Object Bottom Inspector */}
        <ARObjectSheet
          selectedItem={selectedItem}
          onUpdateItem={handleUpdateFurnitureItem}
          onRemoveItem={handleRemoveFurnitureItem}
          onDeselect={() => setSelectedInstanceId(null)}
        />

        {/* Primary Bottom Controls Dock */}
        <ARBottomControls
          onStartPlacingFurniture={handleStartPlacingFurniture}
          onSelectWallMaterial={(id) => setSelectedWallMaterialId(id)}
          activeWallMaterialId={selectedWallMaterialId}
          onUploadPhotoTrigger={(url) => setPhotoFeedUrl(url)}
          onOpenShowroom={() => {
            onClose();
            onOpenShowroom();
          }}
          onSaveDesign={handleSaveARDesign}
        />
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-[#111216]/95 border border-[#E8E3DA]/30 px-5 py-2.5 text-[0.625rem] tracking-[0.24em] font-mono text-[#E8E3DA] uppercase shadow-2xl flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-[#96674C]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
