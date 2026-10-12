import React, { Suspense } from "react";
import type { Metadata } from "next";
import ARVideoClientPage from "./client-page";

export const metadata: Metadata = {
  title: "VÉRO AR Video — Live Camera Spatial Furniture Experience",
  description:
    "Experience quiet luxury furniture in live camera augmented reality with Google model-viewer 4.3.1. WebXR, Android Scene Viewer, and Apple Quick Look support with 1:1 floor calibration.",
};

export default function ARVideoPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#07080E] text-[#E8E3DA] flex items-center justify-center">
          <span className="text-[0.625rem] tracking-[0.28em] font-mono uppercase text-[#8C8B88] animate-pulse">
            LOADING AR VIDEO...
          </span>
        </div>
      }
    >
      <ARVideoClientPage />
    </Suspense>
  );
}
