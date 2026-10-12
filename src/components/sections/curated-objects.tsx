"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Box, Check } from "lucide-react";

interface ProductItem {
  id: string;
  name: string;
  designer: string;
  retailer: string;
  category: string;
  dimensions: string;
  material: string;
  price: string;
  image: string;
  edition: string;
}

export const CuratedObjects: React.FC = () => {
  const products: ProductItem[] = [
    {
      id: "armchair-01",
      name: "SERPENTINE BRONZE & BOUCLÉ CHAIR",
      designer: "Studio Kanso, Zurich",
      retailer: "Kanso Atelier Direct",
      category: "Sculptural Seating",
      dimensions: "840 × 820 × 740 mm",
      material: "Charcoal Bouclé & Burnished Cast Bronze",
      price: "$6,800",
      image: "/images/sculptural-armchair.jpg",
      edition: "Commission No. 04 / Limited 50 Sittings",
    },
    {
      id: "plinth-02",
      name: "MONOLITHIC TRAVERTINE PLINTH",
      designer: "Atelier Tivoli",
      retailer: "De Castelli Stone Works",
      category: "Architectural Tables",
      dimensions: "1400 × 600 × 320 mm",
      material: "Solid Travertine Navona, Unfilled Veins",
      price: "$5,400",
      image: "/images/hero-interior.jpg",
      edition: "Quarry Monolith 2026",
    },
    {
      id: "pavilion-vessel",
      name: "RAW STONE VESSEL & PEDESTAL",
      designer: "Morioka Ceramics, Kyoto",
      retailer: "Kyoto Artisanal Guild",
      category: "Architectural Decor",
      dimensions: "450 × 450 × 1100 mm",
      material: "Wood-Fired Stoneware on Fluted Travertine",
      price: "$3,200",
      image: "/images/spatial-pavilion.jpg",
      edition: "One-of-a-kind Kyoto 2026",
    },
  ];

  const [placedItems, setPlacedItems] = useState<string[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem>(products[0]);

  const togglePlaceInRoom = (id: string) => {
    setPlacedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section id="projects" className="relative w-full py-28 px-6 md:px-12 bg-[#0D0E12] border-b border-[#E8E3DA]/10">
      <div className="max-w-7xl mx-auto">
        {/* SCENE HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-16 hairline-b">
          <div className="space-y-3">
            <Badge sceneIndex="04" variant="outline">
              COMMISSIONED EDITIONS / OBJECTS
            </Badge>
            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-light text-[#E8E3DA] leading-[1.05]">
              Objects of Substance.
            </h2>
          </div>

          <p className="font-sans text-xs tracking-wider text-[#8C8B88] max-w-sm leading-relaxed">
            Curated furniture and architectural lighting selected for their sculptural silhouette and physical longevity. Tested and scaled inside your digital volume.
          </p>
        </div>

        {/* ASYMMETRICAL EDITORIAL PRODUCT DISPLAY */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-16">
          {products.map((item, idx) => {
            const isPlaced = placedItems.includes(item.id);
            return (
              <div
                key={item.id}
                className="group relative flex flex-col justify-between bg-[#111216]/60 border border-[#E8E3DA]/10 hover:border-[#E8E3DA]/30 transition-all duration-700"
                data-cursor-label="INSPECT OBJECT →"
              >
                {/* Object Image */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#07080E]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover object-center brightness-90 group-hover:scale-105 group-hover:brightness-100 transition-all duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111216] via-transparent to-transparent opacity-80" />

                  {/* Top edition stamp */}
                  <div className="absolute top-4 left-4 z-10">
                    <span className="text-[0.5625rem] tracking-[0.2em] font-mono uppercase bg-[#07080E]/80 backdrop-blur-md px-2.5 py-1 text-[#8C8B88] border border-white/5">
                      0{idx + 1} / {item.category}
                    </span>
                  </div>

                  {isPlaced && (
                    <div className="absolute top-4 right-4 z-10 bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[0.5625rem] font-mono tracking-widest px-2.5 py-1 flex items-center gap-1.5 uppercase">
                      <Check className="w-3 h-3" />
                      PLACED IN ROOM
                    </div>
                  )}
                </div>

                {/* Details Body */}
                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase">
                      <span>{item.designer}</span>
                      <span className="font-mono text-[#E8E3DA]">{item.price}</span>
                    </div>

                    <h3 className="font-serif text-2xl text-[#E8E3DA] font-light leading-snug">
                      {item.name}
                    </h3>

                    <p className="text-xs text-[#D1C5B1]/70 leading-relaxed font-sans pt-1">
                      {item.material} • {item.dimensions}
                    </p>
                  </div>

                  {/* Action buttons */}
                  <div className="pt-6 border-t border-[#E8E3DA]/10 space-y-2">
                    <button
                      onClick={() => togglePlaceInRoom(item.id)}
                      className={`w-full py-2.5 text-[0.625rem] tracking-[0.2em] uppercase transition-all duration-300 border flex items-center justify-center gap-2 cursor-pointer ${
                        isPlaced
                          ? "bg-transparent border-[#96674C] text-[#96674C] hover:bg-[#96674C]/10"
                          : "bg-transparent border-[#E8E3DA]/20 text-[#E8E3DA] hover:border-[#E8E3DA] hover:bg-white/[0.02]"
                      }`}
                    >
                      <Box className="w-3 h-3" />
                      {isPlaced ? "REMOVE FROM ROOM" : "PLACE IN MY ROOM →"}
                    </button>

                    <div className="flex items-center justify-between pt-1 text-[0.625rem] tracking-[0.18em] uppercase text-[#8C8B88]">
                      <span>RETAILER: {item.retailer}</span>
                      <span className="text-[#D1C5B1] hover:text-[#E8E3DA] cursor-pointer inline-flex items-center gap-1">
                        VIEW AT RETAILER <ArrowUpRight className="w-2.5 h-2.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
