"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";

interface HeroSceneProps {
  onOpenProjectBriefing?: () => void;
  onOpenSpatialStudio?: () => void;
}

export const HeroScene: React.FC<HeroSceneProps> = ({
  onOpenProjectBriefing,
  onOpenSpatialStudio,
}) => {
  const [lightMode, setLightMode] = useState<"daylight" | "dusk" | "nocturne">("dusk");
  const [activeResidence, setActiveResidence] = useState<number>(0);
  const [isChangingScene, setIsChangingScene] = useState<boolean>(false);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  // Subtle parallax listener for desktop
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Calculate normalized -1 to +1 range with dampening
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setMouseOffset({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const residences = [
    {
      name: "ROTTERDAM PENTHOUSE",
      tagline: "BRUTALIST CONCRETE & WALNUT MIST",
      dimensions: "184 M²",
      ceiling: "3.40 M",
      exposure: "NORTH-WEST / 312°",
      image: "/images/hero-interior.jpg",
      coordinates: "51.9244° N, 4.4777° E",
      shortCity: "ROTTERDAM",
    },
    {
      name: "KYOTO PAVILION",
      tagline: "FLUTED OAK, BRUSHED TRAVERTINE & ARCHES",
      dimensions: "240 M²",
      ceiling: "3.80 M",
      exposure: "EAST-SOUTH / 118°",
      image: "/images/spatial-pavilion.jpg",
      coordinates: "35.0116° N, 135.7681° E",
      shortCity: "KYOTO",
    },
    {
      name: "SANCTUARY RESIDENCE",
      tagline: "SCULPTURAL BRONZE & RAW POURED SLAB",
      dimensions: "165 M²",
      ceiling: "3.20 M",
      exposure: "SOUTH-WEST / 225°",
      image: "/images/sculptural-armchair.jpg",
      coordinates: "47.3769° N, 8.5417° E",
      shortCity: "SANCTUARY",
    },
  ];

  const current = residences[activeResidence];

  const handleSelectResidence = (index: number) => {
    if (index === activeResidence) return;
    setIsChangingScene(true);
    setTimeout(() => {
      setActiveResidence(index);
      setIsChangingScene(false);
    }, 380);
  };

  // Dynamic light ambiance filters for interior preview
  const lightStyles = {
    daylight: "brightness-105 contrast-[1.03] hue-rotate-[-3deg] saturate-[0.98]",
    dusk: "brightness-[0.98] contrast-[1.08] sepia-[0.14] saturate-[1.12]",
    nocturne: "brightness-[0.88] contrast-[1.15] hue-rotate-[4deg] saturate-[0.92]",
  };

  // Atmospheric background tone adjustments per light state
  const bgAtmosphereFilter = {
    daylight: "brightness-[1.02] contrast-[1.04] saturate-[0.95]",
    dusk: "brightness-[1.00] contrast-[1.08] saturate-[1.15]",
    nocturne: "brightness-[0.82] contrast-[1.14] saturate-[0.85]",
  };

  return (
    <section className="relative w-full min-h-[100svh] flex flex-col justify-between pt-28 md:pt-32 pb-8 md:pb-12 px-6 md:px-12 lg:px-16 overflow-hidden">
      {/* =========================================================================
          ATMOSPHERIC LIVING ENVIRONMENT (BACKGROUND CLOUDS, HAZE, LIGHT RAYS)
          ========================================================================= */}
      <div
        className={`absolute inset-0 pointer-events-none transition-all duration-1000 ease-out select-none ${bgAtmosphereFilter[lightMode]}`}
      >
        {/* Base dark environment tone */}
        <div className="absolute inset-0 bg-[#07080E]" />

        {/* LAYER 1: DEEP BACKGROUND ROLLING CLOUDS (Subtle parallax + slow 48s organic drift) */}
        <div
          className="absolute -inset-12 md:-inset-20 animate-cloud-drift-slow transition-transform duration-700 ease-out"
          style={{
            transform: `translate3d(${mouseOffset.x * -6}px, ${mouseOffset.y * -5}px, 0)`,
          }}
        >
          <Image
            src="/images/hero-clouds-sky.jpg"
            alt="Atmospheric clouds"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_35%] opacity-70 md:opacity-85 mix-blend-screen"
          />
        </div>

        {/* LAYER 2: MIDGROUND ROLLING CLOUD MIST & HAZE (Multi-directional drift) */}
        <div
          className="absolute -inset-16 md:-inset-24 animate-cloud-haze transition-transform duration-700 ease-out"
          style={{
            transform: `translate3d(${mouseOffset.x * 8}px, ${mouseOffset.y * 6}px, 0)`,
          }}
        >
          <Image
            src="/images/cloud-haze-layer.jpg"
            alt="Atmospheric cloud haze"
            fill
            sizes="100vw"
            className="object-cover object-center opacity-40 mix-blend-screen filter contrast-125"
          />
        </div>

        {/* LAYER 3: VOLUMETRIC WARM LIGHT BEAMS BREAKING THROUGH CLOUDS */}
        {/* Soft champagne & muted amber sunburst behind the clouds */}
        <div
          className={`absolute top-[6%] right-[10%] md:right-[20%] w-[500px] md:w-[850px] h-[400px] md:h-[650px] rounded-full blur-[90px] md:blur-[130px] pointer-events-none animate-sunlight-breathe transition-all duration-1000 ${
            lightMode === "dusk"
              ? "bg-gradient-to-br from-[#E2B079]/35 via-[#96674C]/25 to-transparent"
              : lightMode === "daylight"
              ? "bg-gradient-to-br from-[#F5EADB]/30 via-[#C5BAA8]/20 to-transparent"
              : "bg-gradient-to-br from-[#96674C]/15 via-[#3D3338]/20 to-transparent"
          }`}
          style={{
            transform: `translate3d(${mouseOffset.x * -10}px, ${mouseOffset.y * -8}px, 0)`,
          }}
        />

        {/* Architectural subtle grain */}
        <div className="absolute inset-0 architectural-grain opacity-35" />

        {/* Cinematic Vignetting & Smooth Transition into lower sections */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#07080E] via-[#07080E]/25 to-[#07080E]/40" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-b from-transparent via-[#07080E]/80 to-[#07080E]" />
      </div>

      {/* =========================================================================
          HERO CONTENT CONTAINER (Strict Grid: Left 50% Text, Right 45% Room)
          ========================================================================= */}
      <div className="max-w-7xl mx-auto w-full my-auto py-8 md:py-14 relative z-10 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:gap-12 lg:gap-14 items-center">
          
          {/* =====================================================================
              LEFT COLUMN: EDITORIAL HEADLINE & SUPPORTING COPY (Exact Max-Width)
              ===================================================================== */}
          <div
            className="lg:col-span-6 xl:col-span-6 flex flex-col justify-center max-w-[620px] transition-transform duration-700 ease-out"
            style={{
              transform: `translate3d(${mouseOffset.x * 3}px, ${mouseOffset.y * 2}px, 0)`,
            }}
          >
            {/* MICRO-LABEL (Restrained Architectural Manrope Upper) */}
            <div className="flex items-center gap-3 mb-6 md:mb-8">
              <span className="text-[0.6875rem] font-sans tracking-[0.24em] font-medium text-[#E8E3DA]/80">
                01
              </span>
              <span className="w-6 h-[1px] bg-[#E8E3DA]/30" />
              <p className="text-[0.6875rem] font-sans tracking-[0.24em] text-[#8C8B88] uppercase">
                IMMERSIVE SPATIAL PREVIEW ENGINE
              </p>
            </div>

            {/* EDITORIAL DISPLAY HEADLINE (Cormorant Garamond, responsive, non-colliding) */}
            <div className="space-y-1 md:space-y-2 mb-6 md:mb-8">
              <div className="overflow-hidden">
                <h1 className="font-serif text-[2.75rem] sm:text-5xl md:text-6xl lg:text-[4.5rem] xl:text-[5.5rem] font-light text-[#E8E3DA] leading-[0.92] tracking-[-0.03em] uppercase">
                  YOUR
                </h1>
              </div>
              <div className="overflow-hidden">
                <h1 className="font-serif text-[2.75rem] sm:text-5xl md:text-6xl lg:text-[4.5rem] xl:text-[5.5rem] font-light text-[#E8E3DA] leading-[0.92] tracking-[-0.03em] uppercase">
                  SPACE.
                </h1>
              </div>
              <div className="overflow-hidden pt-1">
                <h1 className="font-serif text-[3.1rem] sm:text-[3.5rem] md:text-7xl lg:text-[5rem] xl:text-[6.2rem] font-light text-[#D1C5B1] leading-[0.9] tracking-[-0.03em] italic uppercase">
                  REIMAGINED.
                </h1>
              </div>
            </div>

            {/* SUPPORTING COPY (Exact requirement text, max-w-[520px]) */}
            <p className="font-sans text-xs sm:text-sm tracking-wider text-[#8C8B88] max-w-[500px] md:max-w-[540px] leading-relaxed mb-8">
              Experience your room before physical alteration. Modify architectural surfaces, curate authentic designer furniture, calibrate directional sunlight, and preview finishes in cinematic spatial fidelity.
            </p>

            {/* ACTION TRIGGERS */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-5 mb-8">
              <Button
                variant="outline"
                size="lg"
                onClick={onOpenProjectBriefing}
                className="hover:border-[#E8E3DA] transition-all duration-300"
              >
                START A PROJECT →
              </Button>
              <Button
                variant="minimal"
                size="md"
                onClick={onOpenSpatialStudio}
                className="text-xs tracking-[0.2em] text-[#D1C5B1]/80 hover:text-[#E8E3DA] cursor-pointer"
              >
                ENTER SPATIAL STUDIO →
              </Button>
            </div>

            {/* ARCHITECTURAL METADATA READOUT */}
            <div className="pt-6 border-t border-[#E8E3DA]/10 grid grid-cols-3 gap-4 sm:gap-6 max-w-[460px] text-[0.625rem] tracking-[0.22em] uppercase text-[#8C8B88]">
              <div>
                <span className="block text-[#D1C5B1] mb-1 font-mono">VOLUME</span>
                <span>{current.dimensions}</span>
              </div>
              <div>
                <span className="block text-[#D1C5B1] mb-1 font-mono">CEILING</span>
                <span>{current.ceiling}</span>
              </div>
              <div>
                <span className="block text-[#D1C5B1] mb-1 font-mono">ORIENTATION</span>
                <span className="truncate block">{current.exposure}</span>
              </div>
            </div>
          </div>

          {/* =====================================================================
              RIGHT COLUMN: CINEMATIC ROOM PREVIEW VIEWPORT (Independent Region)
              ===================================================================== */}
          <div
            className="lg:col-span-6 xl:col-span-6 w-full flex justify-center lg:justify-end transition-transform duration-700 ease-out"
            style={{
              transform: `translate3d(${mouseOffset.x * -4}px, ${mouseOffset.y * -3}px, 0)`,
            }}
          >
            <div
              className="w-full max-w-[580px] group relative bg-[#0D0E12] border border-[#E8E3DA]/15 shadow-2xl shadow-black/80 transition-all duration-700 hover:border-[#E8E3DA]/30"
              data-cursor-label="INSPECT ROOM →"
            >
              {/* Architectural Viewport Frame */}
              <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#07080E]">
                {/* Scene Image with Crossfade Transition & Light Mode Grading */}
                <Image
                  src={current.image}
                  alt={current.name}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 45vw"
                  className={`object-cover object-center transition-all duration-700 ease-out group-hover:scale-[1.03] ${
                    lightStyles[lightMode]
                  } ${isChangingScene ? "opacity-30 blur-sm scale-95" : "opacity-100 blur-0 scale-100"}`}
                />

                {/* Dynamic Lighting Overlay */}
                <div
                  className={`absolute inset-0 transition-opacity duration-700 pointer-events-none ${
                    lightMode === "dusk"
                      ? "bg-amber-950/20 mix-blend-color-dodge"
                      : lightMode === "daylight"
                      ? "bg-sky-900/10 mix-blend-screen"
                      : "bg-[#07080E]/40 mix-blend-multiply"
                  }`}
                />

                {/* Subtle Cinematic Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#07080E] via-transparent to-transparent opacity-90 pointer-events-none" />

                {/* Top-Right: Refined Translucent Lighting Controls */}
                <div className="absolute top-4 right-4 z-20 flex items-center gap-1 p-1 bg-[#07080E]/80 backdrop-blur-md border border-[#E8E3DA]/15 rounded-full shadow-lg">
                  <button
                    onClick={() => setLightMode("daylight")}
                    className={`px-3 py-1 text-[0.5625rem] tracking-[0.2em] uppercase rounded-full transition-all duration-300 cursor-pointer ${
                      lightMode === "daylight"
                        ? "bg-[#E8E3DA] text-[#07080E] font-medium shadow-sm"
                        : "text-[#8C8B88] hover:text-[#E8E3DA]"
                    }`}
                    title="5500K Daylight Calibration"
                  >
                    DAYLIGHT
                  </button>
                  <button
                    onClick={() => setLightMode("dusk")}
                    className={`px-3 py-1 text-[0.5625rem] tracking-[0.2em] uppercase rounded-full transition-all duration-300 cursor-pointer ${
                      lightMode === "dusk"
                        ? "bg-[#D1C5B1] text-[#07080E] font-medium shadow-sm"
                        : "text-[#8C8B88] hover:text-[#E8E3DA]"
                    }`}
                    title="2700K Warm Golden Dusk"
                  >
                    DUSK
                  </button>
                  <button
                    onClick={() => setLightMode("nocturne")}
                    className={`px-3 py-1 text-[0.5625rem] tracking-[0.2em] uppercase rounded-full transition-all duration-300 cursor-pointer ${
                      lightMode === "nocturne"
                        ? "bg-[#E8E3DA] text-[#07080E] font-medium shadow-sm"
                        : "text-[#8C8B88] hover:text-[#E8E3DA]"
                    }`}
                    title="1800K Nocturne Downlight"
                  >
                    NOCTURNE
                  </button>
                </div>

                {/* Bottom Left Scene Architectural Metadata Overlay */}
                <div className="absolute bottom-5 left-5 right-5 z-20 flex items-end justify-between pointer-events-none">
                  <div className="space-y-1">
                    <span className="text-[0.5625rem] tracking-[0.28em] text-[#96674C] uppercase font-mono block">
                      ACTIVE SCENE
                    </span>
                    <h3 className="font-serif text-xl sm:text-2xl text-[#E8E3DA] font-light tracking-wide">
                      {current.name}
                    </h3>
                    <p className="text-[0.5625rem] tracking-[0.2em] text-[#8C8B88] uppercase">
                      {current.tagline}
                    </p>
                  </div>

                  <div className="hidden sm:block text-right text-[0.5625rem] tracking-[0.2em] text-[#D1C5B1]/70 uppercase font-mono">
                    <div>{current.coordinates}</div>
                  </div>
                </div>
              </div>

              {/* Bottom Residence Switcher (Rotterdam Penthouse / Kyoto Pavilion / Sanctuary Residence) */}
              <div className="grid grid-cols-3 border-t border-[#E8E3DA]/12 bg-[#07080E]/95 backdrop-blur-sm">
                {residences.map((res, idx) => (
                  <button
                    key={res.name}
                    onClick={() => handleSelectResidence(idx)}
                    className={`p-3.5 text-left transition-all duration-300 border-r border-[#E8E3DA]/10 last:border-r-0 cursor-pointer ${
                      activeResidence === idx
                        ? "bg-[#14151B] border-b-2 border-b-[#96674C]"
                        : "hover:bg-[#E8E3DA]/[0.03]"
                    }`}
                  >
                    <span className="block text-[0.5625rem] tracking-[0.22em] font-mono text-[#96674C] mb-0.5">
                      0{idx + 1}
                    </span>
                    <span className="block text-[0.625rem] tracking-[0.16em] uppercase text-[#D1C5B1] font-medium truncate">
                      {res.shortCity}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          LOWER SECTION: REFINED SCROLL CUE & ATELIER TELEMETRY
          ========================================================================= */}
      <div className="max-w-7xl mx-auto w-full pt-4 flex items-center justify-between text-[0.625rem] tracking-[0.24em] text-[#8C8B88] uppercase relative z-10">
        <a
          href="#materials"
          className="flex items-center gap-3.5 text-[#D1C5B1]/80 hover:text-[#E8E3DA] transition-colors duration-300 group cursor-pointer"
        >
          {/* Refined thin circular scroll cue */}
          <span className="relative flex items-center justify-center w-5 h-5 rounded-full border border-[#E8E3DA]/30 group-hover:border-[#E8E3DA]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E8E3DA] animate-subtle-circle" />
          </span>
          <span className="tracking-[0.26em]">SCROLL TO EXPLORE</span>
        </a>

        <div className="hidden sm:flex items-center gap-4 text-[#D1C5B1]/70">
          <span>SPATIAL RUNTIME: CALIBRATED</span>
          <span>•</span>
          <span>PHYSICAL ACCURACY 99.4%</span>
        </div>
      </div>
    </section>
  );
};
