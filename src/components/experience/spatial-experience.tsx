"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { SpatialStudioModal } from "@/components/studio/spatial-studio-modal";
import { CreateYourSpaceModal } from "@/components/ar/create-your-space-modal";
import { ProjectBriefingModal } from "@/components/sections/project-briefing-modal";
import { CustomCursor } from "@/components/ui/cursor";

export interface SpatialHandoff {
  productId: string;
  variantId?: string;
}

interface SpatialExperienceValue {
  openStudio: (handoff?: SpatialHandoff) => void;
  openAR: (handoff?: SpatialHandoff) => void;
  openBriefing: () => void;
}

const SpatialExperienceContext = createContext<SpatialExperienceValue | null>(null);

export function useSpatialExperience(): SpatialExperienceValue {
  const ctx = useContext(SpatialExperienceContext);
  if (!ctx) {
    throw new Error("useSpatialExperience must be used within SpatialExperienceProvider");
  }
  return ctx;
}

export function SpatialExperienceProvider({ children }: { children: React.ReactNode }) {
  const [studioOpen, setStudioOpen] = useState(false);
  const [arOpen, setArOpen] = useState(false);
  const [briefingOpen, setBriefingOpen] = useState(false);
  const [studioHandoff, setStudioHandoff] = useState<SpatialHandoff | null>(null);
  const [arHandoff, setArHandoff] = useState<SpatialHandoff | null>(null);

  const openStudio = useCallback((handoff?: SpatialHandoff) => {
    setStudioHandoff(handoff ?? null);
    setStudioOpen(true);
  }, []);

  const openAR = useCallback((handoff?: SpatialHandoff) => {
    setArHandoff(handoff ?? null);
    setArOpen(true);
  }, []);

  const value = useMemo(
    () => ({
      openStudio,
      openAR,
      openBriefing: () => setBriefingOpen(true),
    }),
    [openStudio, openAR]
  );

  return (
    <SpatialExperienceContext.Provider value={value}>
      <CustomCursor />
      {children}
      <ProjectBriefingModal isOpen={briefingOpen} onClose={() => setBriefingOpen(false)} />
      <SpatialStudioModal
        isOpen={studioOpen}
        onClose={() => setStudioOpen(false)}
        handoff={studioHandoff}
        onHandoffConsumed={() => setStudioHandoff(null)}
        onLaunchAR={() => {
          setStudioOpen(false);
          setArOpen(true);
        }}
      />
      <CreateYourSpaceModal
        isOpen={arOpen}
        onClose={() => setArOpen(false)}
        handoff={arHandoff}
        onHandoffConsumed={() => setArHandoff(null)}
        onOpenShowroom={() => {
          setArOpen(false);
          setStudioOpen(true);
        }}
      />
    </SpatialExperienceContext.Provider>
  );
}
