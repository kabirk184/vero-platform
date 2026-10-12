"use client";

import React, { useState } from "react";
import {
  analyzeDesignState,
  DESIGN_PRESETS,
  RoomDesignStyle,
  DesignContextInput,
} from "@/catalog/design-intelligence";
import {
  Sparkles,
  ChevronDown,
  ChevronUp,
  Plus,
  Compass,
  Layers,
  Scale,
  Palette,
  Check,
} from "lucide-react";

interface DesignInsightPanelProps {
  context: DesignContextInput;
  onAddPiece?: (studioType: string) => void;
  onApplyPreset?: (wallId: string, floorId: string) => void;
  className?: string;
  isMobileDrawer?: boolean;
}

export const DesignInsightPanel: React.FC<DesignInsightPanelProps> = ({
  context,
  onAddPiece,
  onApplyPreset,
  className = "",
  isMobileDrawer = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<RoomDesignStyle | null>(null);
  const [expandedRecId, setExpandedRecId] = useState<string | null>(null);

  const effectiveContext: DesignContextInput = {
    ...context,
    userPreferredStyle: selectedStyle ?? context.userPreferredStyle,
  };

  const analysis = analyzeDesignState(effectiveContext);

  return (
    <div
      className={`transition-all duration-300 font-sans z-30 ${
        isMobileDrawer
          ? "w-full bg-[#0A0B10]/95 backdrop-blur-xl border-t border-[#E8E3DA]/15 text-[#E8E3DA]"
          : "bg-[#0A0B10]/90 backdrop-blur-md border border-[#E8E3DA]/15 text-[#E8E3DA] shadow-2xl"
      } ${className}`}
    >
      {/* ── Collapsed Toggle Bar ────────────────────────────────────────── */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/[0.03] transition-colors cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-3.5 h-3.5 text-[#96674C]" />
          <span className="text-[0.625rem] tracking-[0.24em] font-mono uppercase text-[#E8E3DA] font-medium">
            DESIGN INSIGHT
          </span>
          <span className="hidden sm:inline text-[0.5625rem] font-mono text-[#8C8B88] border border-white/10 px-1.5 py-0.5 uppercase">
            {analysis.detectedStyle}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[0.5625rem] font-mono uppercase text-[#96674C]">
            {analysis.stateKind === "INSIGHT_AVAILABLE"
              ? "● INSIGHT READY"
              : analysis.stateKind === "BUILDING_PROFILE"
              ? "◐ ANALYZING"
              : "○ LIMITED DATA"}
          </span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-[#8C8B88]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#8C8B88]" />
          )}
        </div>
      </button>

      {/* ── Expanded Intelligence Body ───────────────────────────────────── */}
      {isOpen && (
        <div className="p-5 border-t border-[#E8E3DA]/10 space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          {/* 1. Current Direction & Style Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[0.5625rem] tracking-[0.24em] font-mono uppercase text-[#8C8B88]">
                CURRENT DIRECTION
              </span>
              <span className="text-[0.5625rem] font-mono text-[#D1C5B1]">
                Confidence: {(analysis.confidenceScore * 100).toFixed(0)}%
              </span>
            </div>

            <div className="flex items-baseline justify-between">
              <h3 className="font-serif text-2xl text-[#E8E3DA] font-light">
                {analysis.detectedStyle}
              </h3>
            </div>

            {/* Design Presets (Modifies Real State) */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[0.5rem] tracking-[0.2em] font-mono uppercase text-[#8C8B88]">
                ARCHITECTURAL PRESETS
              </span>
              <div className="flex flex-wrap gap-1.5">
                {DESIGN_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setSelectedStyle(preset.name);
                      onApplyPreset?.(preset.wallMaterialId, preset.floorMaterialId);
                    }}
                    className={`px-2.5 py-1 text-[0.5625rem] font-mono uppercase border transition-all cursor-pointer ${
                      analysis.detectedStyle === preset.name
                        ? "border-[#96674C] bg-[#96674C]/20 text-[#E8E3DA]"
                        : "border-white/10 text-[#8C8B88] hover:border-white/30 hover:text-[#D1C5B1]"
                    }`}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2. Primary Editorial Guidance */}
          <div className="p-4 bg-white/[0.02] border border-white/10 space-y-2">
            <div className="flex items-center gap-2">
              <Compass className="w-3.5 h-3.5 text-[#96674C]" />
              <h4 className="text-xs font-mono uppercase tracking-wider text-[#E8E3DA]">
                {analysis.primaryInsight.title}
              </h4>
            </div>
            <p className="text-xs text-[#D1C5B1] font-serif italic leading-relaxed">
              &ldquo;{analysis.primaryInsight.summary}&rdquo;
            </p>
            <p className="text-[0.6875rem] text-[#8C8B88] leading-relaxed pt-1 border-t border-white/5 font-sans">
              {analysis.primaryInsight.detail}
            </p>
          </div>

          {/* 3. Material Intelligence & Active Palette */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[0.5625rem] tracking-[0.24em] font-mono uppercase text-[#8C8B88] flex items-center gap-1.5">
                <Palette className="w-3 h-3 text-[#96674C]" />
                ACTIVE MATERIAL PALETTE
              </span>
            </div>

            {/* Swatch Strip */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {analysis.dominantColors.map((color) => (
                <div key={color.id} className="flex items-center gap-1.5 shrink-0 bg-white/[0.02] border border-white/10 px-2 py-1">
                  <span
                    className="w-3 h-3 rounded-full border border-white/20 shrink-0"
                    style={{ background: color.hex }}
                  />
                  <span className="text-[0.5625rem] font-mono uppercase text-[#D1C5B1]">
                    {color.name}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-[0.6875rem] text-[#8C8B88] leading-relaxed bg-[#07080E] p-2.5 border border-white/5">
              {analysis.materialInsight.harmonyEvaluation}
            </p>
          </div>

          {/* 4. Composition Balance & Proportion Awareness */}
          <div className="p-3.5 bg-[#07080E] border border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[0.5625rem] tracking-[0.22em] font-mono uppercase text-[#8C8B88] flex items-center gap-1.5">
                <Scale className="w-3 h-3 text-[#96674C]" />
                VISUAL BALANCE
              </span>
              <span className="text-[0.5625rem] font-mono uppercase text-emerald-400">
                {analysis.balanceAnalysis.visualWeightStatus}
              </span>
            </div>
            <p className="text-[0.6875rem] text-[#8C8B88] leading-relaxed">
              {analysis.balanceAnalysis.balanceNote}
            </p>
            {analysis.scaleNote && (
              <p className="text-[0.625rem] text-[#D1C5B1] font-mono pt-1.5 border-t border-white/5">
                {analysis.scaleNote}
              </p>
            )}
          </div>

          {/* 5. Complete the Space (Real Recommendations) */}
          {analysis.recommendations.length > 0 && (
            <div className="space-y-3 pt-2">
              <span className="text-[0.5625rem] tracking-[0.24em] font-mono uppercase text-[#96674C] flex items-center gap-1.5">
                <Layers className="w-3 h-3" />
                COMPLETE THE SPACE
              </span>

              <div className="space-y-2.5">
                {analysis.recommendations.map((rec) => {
                  const isExpanded = expandedRecId === rec.assetId;
                  return (
                    <div
                      key={rec.assetId}
                      className="p-3 bg-[#0E1015] border border-white/10 hover:border-white/20 transition-all space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-0.5">
                          <span className="text-[0.5rem] font-mono uppercase text-[#96674C]">
                            {rec.category}
                          </span>
                          <h5 className="font-serif text-sm text-[#E8E3DA]">
                            {rec.name}
                          </h5>
                          <p className="text-[0.5625rem] font-mono text-[#8C8B88]">
                            {rec.material} • {rec.dimensions}
                          </p>
                        </div>

                        {onAddPiece && (
                          <button
                            type="button"
                            onClick={() => onAddPiece(rec.studioType)}
                            className="px-2.5 py-1.5 bg-white/[0.05] hover:bg-white/[0.12] border border-[#E8E3DA]/25 text-[0.5625rem] font-mono uppercase text-[#E8E3DA] transition-all flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            <Plus className="w-3 h-3" />
                            <span>ADD</span>
                          </button>
                        )}
                      </div>

                      <p className="text-[0.6875rem] text-[#8C8B88] leading-relaxed">
                        {rec.reason}
                      </p>

                      {/* Expandable "Why This Works" */}
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => setExpandedRecId(isExpanded ? null : rec.assetId)}
                          className="text-[0.5625rem] font-mono uppercase text-[#96674C] hover:underline cursor-pointer flex items-center gap-1"
                        >
                          <span>{isExpanded ? "▾ HIDE REASONING" : "▸ WHY THIS WORKS"}</span>
                        </button>
                        {isExpanded && (
                          <p className="mt-1.5 p-2 bg-black/40 border border-white/5 text-[0.625rem] text-[#D1C5B1] font-mono leading-relaxed">
                            {rec.whyThisWorks}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
