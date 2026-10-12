"use client";

import React, { useState } from "react";
import { X, Check, Box, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProjectBriefingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProjectBriefingModal: React.FC<ProjectBriefingModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [projectType, setProjectType] = useState("Private Penthouse");
  const [palette, setPalette] = useState("Travertine & Raw Concrete");
  const [lighting, setLighting] = useState("Amber Nocturne 2200K");
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Dark backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Slide-out drawer */}
      <div className="relative w-full max-w-xl bg-[#0D0E12] border-l border-[#E8E3DA]/15 h-full overflow-y-auto p-8 sm:p-12 text-[#E8E3DA] z-10 flex flex-col justify-between">
        <div>
          {/* Top header */}
          <div className="flex items-center justify-between pb-8 border-b border-[#E8E3DA]/10">
            <div>
              <span className="text-[0.625rem] tracking-[0.25em] text-[#96674C] uppercase font-mono block">
                ATELIER BRIEFING / 2026
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl text-[#E8E3DA] font-light mt-1">
                Start a Project.
              </h3>
            </div>

            <button
              onClick={onClose}
              className="p-2 border border-white/10 hover:border-white/40 text-[#8C8B88] hover:text-[#E8E3DA] transition-all cursor-pointer"
              aria-label="Close Briefing Drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {submitted ? (
            <div className="py-20 text-center space-y-6">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#96674C]/20 border border-[#96674C] flex items-center justify-center text-[#E8E3DA]">
                <Check className="w-8 h-8" />
              </div>
              <h4 className="font-serif text-3xl font-light text-[#E8E3DA]">
                Commission Received.
              </h4>
              <p className="text-xs tracking-wider text-[#8C8B88] max-w-sm mx-auto leading-relaxed">
                Your spatial parameters have been encrypted into our architectural queue. A design director from our Zurich or Paris studio will contact you within 24 hours.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSubmitted(false);
                  onClose();
                }}
              >
                RETURN TO SPACE →
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8 pt-8">
              {/* Scope Selection */}
              <div className="space-y-3">
                <label className="text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase block">
                  01 / TYPOLOGY OF THE ARCHITECTURAL SPACE
                </label>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  {[
                    "Private Penthouse",
                    "Architectural Pavilion",
                    "Residential Sanctuary",
                    "Private Art Gallery",
                  ].map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setProjectType(type)}
                      className={`p-3 text-left border transition-all cursor-pointer ${
                        projectType === type
                          ? "bg-[#111216] border-[#E8E3DA] text-[#E8E3DA]"
                          : "border-white/5 bg-[#07080E]/60 text-[#8C8B88] hover:border-white/20"
                      }`}
                    >
                      <span className="block text-[0.5625rem] font-mono text-[#96674C] mb-1">
                        SELECT
                      </span>
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Spatial Coordinates & Dimensions */}
              <div className="space-y-3">
                <label className="text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase block">
                  02 / DIMENSIONS & CITY LOCATION
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="ESTIMATED AREA (E.G. 220 M²)"
                    className="w-full bg-[#07080E] border border-white/10 p-3 text-xs tracking-wider text-[#E8E3DA] placeholder:text-[#8C8B88]/60 focus:border-[#E8E3DA] focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="CITY / REGION (E.G. ZURICH)"
                    className="w-full bg-[#07080E] border border-white/10 p-3 text-xs tracking-wider text-[#E8E3DA] placeholder:text-[#8C8B88]/60 focus:border-[#E8E3DA] focus:outline-none"
                  />
                </div>
              </div>

              {/* Material Preference */}
              <div className="space-y-3">
                <label className="text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase block">
                  03 / PRIMARY MATERIAL DIRECTION
                </label>
                <div className="grid grid-cols-1 gap-2 text-xs">
                  {[
                    "Travertine Navona & Poured Raw Concrete",
                    "Charred Shou Sugi Ban & Patinated Bronze",
                    "Calacatta Viola & Smoked European Oak",
                    "Belgian Slub Linen & Minimalist Plaster",
                  ].map((pal) => (
                    <button
                      type="button"
                      key={pal}
                      onClick={() => setPalette(pal)}
                      className={`p-3 text-left border transition-all flex items-center justify-between cursor-pointer ${
                        palette === pal
                          ? "bg-[#111216] border-[#E8E3DA] text-[#E8E3DA]"
                          : "border-white/5 bg-[#07080E]/60 text-[#8C8B88] hover:border-white/20"
                      }`}
                    >
                      <span>{pal}</span>
                      {palette === pal && <Check className="w-3.5 h-3.5 text-[#E8E3DA]" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-3">
                <label className="text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase block">
                  04 / CLIENT REGISTRY
                </label>
                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="FULL NAME"
                    className="w-full bg-[#07080E] border border-white/10 p-3 text-xs tracking-wider text-[#E8E3DA] placeholder:text-[#8C8B88]/60 focus:border-[#E8E3DA] focus:outline-none"
                  />
                  <input
                    type="email"
                    required
                    placeholder="ARCHITECTURAL / PROFESSIONAL EMAIL"
                    className="w-full bg-[#07080E] border border-white/10 p-3 text-xs tracking-wider text-[#E8E3DA] placeholder:text-[#8C8B88]/60 focus:border-[#E8E3DA] focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4">
                <Button
                  variant="solid-ivory"
                  size="lg"
                  className="w-full"
                  type="submit"
                >
                  TRANSMIT SPATIAL COMMISSION →
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Drawer footer */}
        <div className="pt-8 border-t border-[#E8E3DA]/10 flex items-center justify-between text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase">
          <span>SPATIAL COMPUTING AG</span>
          <span className="text-[#96674C] font-mono">CODE: VR-2026-X</span>
        </div>
      </div>
    </div>
  );
};
