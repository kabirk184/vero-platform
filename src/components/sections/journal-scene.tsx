"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";

export const JournalScene: React.FC = () => {
  const essays = [
    {
      index: "01",
      title: "The Geometry of Restraint: Why Negative Space is the Most Expensive Luxury",
      author: "Julian von Berg",
      date: "OCTOBER 2026",
      category: "SPATIAL THEORY",
      readTime: "6 MIN READ",
      excerpt:
        "True architectural luxury is not an accumulation of ornamental objects. It is the disciplined choreography of void, unadorned limestone, and directional shadow.",
    },
    {
      index: "02",
      title: "Light as Matter: Calculating the Photometric Soul of a Concrete Room",
      author: "Elena Rostova",
      date: "SEPTEMBER 2026",
      category: "OPTICS & SIMULATION",
      readTime: "8 MIN READ",
      excerpt:
        "A wall changes in mass every sixteen minutes as the sun descends. How real-time spectral raytracing replaces guesswork in residential commissions.",
    },
    {
      index: "03",
      title: "Tactile Fidelity: Calibrating Shou Sugi Ban & Belgian Slub Linen in Spatial Runtimes",
      author: "Kenzo Takahashi",
      date: "AUGUST 2026",
      category: "MATERIAL SCIENCE",
      readTime: "5 MIN READ",
      excerpt:
        "Why standard 3D rendering looks like plastic, and how multi-angle BRDF micro-facet capture reproduces the authentic tactile friction of physical matter.",
    },
  ];

  return (
    <section id="journal" className="relative w-full py-28 px-6 md:px-12 bg-[#07080E] border-b border-[#E8E3DA]/10">
      <div className="max-w-7xl mx-auto">
        {/* SCENE HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-16 hairline-b">
          <div className="space-y-3">
            <Badge sceneIndex="05" variant="outline">
              DISCOURSE / EDITORIAL JOURNAL
            </Badge>
            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-light text-[#E8E3DA] leading-[1.05]">
              The Spatial Monograph.
            </h2>
          </div>

          <p className="font-sans text-xs tracking-wider text-[#8C8B88] max-w-sm leading-relaxed">
            Essays on quiet luxury, spatial computing, tactile materials, and the evolving relationship between digital prototypes and physical permanence.
          </p>
        </div>

        {/* ESSAY LIST / ARCHITECTURAL RHYTHM */}
        <div className="divide-y divide-[#E8E3DA]/10 pt-8">
          {essays.map((essay) => (
            <article
              key={essay.index}
              className="group py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-baseline hover:bg-white/[0.015] transition-all duration-500 px-4 -mx-4 cursor-pointer"
            >
              {/* Left Index & Metadata */}
              <div className="lg:col-span-3 space-y-2">
                <span className="font-mono text-xs text-[#96674C] block">
                  [{essay.index} / {essay.category}]
                </span>
                <div className="text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase">
                  {essay.date} • {essay.readTime}
                </div>
              </div>

              {/* Center Title & Excerpt */}
              <div className="lg:col-span-8 space-y-4">
                <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#E8E3DA] group-hover:text-[#D1C5B1] transition-colors font-light leading-snug">
                  {essay.title}
                </h3>
                <p className="font-sans text-xs sm:text-sm text-[#8C8B88] leading-relaxed max-w-2xl">
                  {essay.excerpt}
                </p>
                <div className="text-[0.625rem] tracking-[0.2em] text-[#D1C5B1]/70 uppercase">
                  BY {essay.author}
                </div>
              </div>

              {/* Right Arrow indicator */}
              <div className="lg:col-span-1 flex lg:justify-end items-center">
                <div className="w-10 h-10 rounded-full border border-[#E8E3DA]/20 group-hover:border-[#E8E3DA] flex items-center justify-center text-[#E8E3DA] transition-all duration-300 group-hover:translate-x-1">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
