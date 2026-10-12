"use client";

import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { HeroScene } from "@/components/sections/hero-scene";
import { MaterialLab } from "@/components/sections/material-lab";
import { SpatialStudioPreview } from "@/components/sections/spatial-studio-preview";
import { CuratedObjects } from "@/components/sections/curated-objects";
import { JournalScene } from "@/components/sections/journal-scene";
import { useSpatialExperience } from "@/components/experience/spatial-experience";

export default function Home() {
  const { openStudio, openAR, openBriefing } = useSpatialExperience();

  return (
    <main className="relative min-h-screen bg-[#07080E] text-[#E8E3DA] selection:bg-[#96674C]/30 selection:text-[#E8E3DA]">
      <Navigation />

      <HeroScene
        onOpenProjectBriefing={openBriefing}
        onOpenSpatialStudio={() => openStudio()}
      />

      <MaterialLab />

      <SpatialStudioPreview onOpenSpatialStudio={() => openStudio()} />

      <CuratedObjects />

      <JournalScene />

      <Footer />
    </main>
  );
}
