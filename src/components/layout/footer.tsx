"use client";

import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";

export const Footer: React.FC = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
    }
  };

  return (
    <footer className="w-full bg-[#07080E] border-t border-[#E8E3DA]/10 pt-24 pb-16 text-[#E8E3DA]">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* TOP ROW: EDITORIAL STATEMENT & PRIVATE ACCESS REGISTRATION */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 pb-20 hairline-b">
          <div className="lg:col-span-7 space-y-6">
            <span className="text-[0.625rem] tracking-[0.25em] text-[#96674C] uppercase">
              EPILOGUE / MANIFESTO
            </span>
            <h3 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-[#E8E3DA] leading-[1.1] max-w-xl">
              Space is not merely volume. It is the silent architecture of how we feel.
            </h3>
            <p className="font-sans text-xs tracking-wider text-[#8C8B88] max-w-md leading-relaxed">
              VÉRO bridges physical materiality and spatial simulation, allowing residential and commercial environments to be orchestrated with surgical precision before realization.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-end space-y-6">
            <div>
              <span className="text-[0.625rem] tracking-[0.25em] text-[#8C8B88] uppercase block mb-2">
                STUDIO REGISTRY / PRIVATE INVITATION
              </span>
              <p className="text-xs text-[#D1C5B1]/70 leading-relaxed mb-4">
                Receive private access to new spatial environments, material libraries, and commissioned releases.
              </p>
            </div>

            {subscribed ? (
              <div className="p-4 bg-[#111216] border border-[#96674C]/40 text-xs tracking-wider text-[#E8E3DA]">
                THANK YOU. YOUR REQUEST HAS BEEN RECORDED IN OUR ARCHIVE.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex items-center">
                <input
                  type="email"
                  required
                  placeholder="ENTER ARCHITECTURAL EMAIL"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border-b border-[#E8E3DA]/25 py-3 text-xs tracking-wider text-[#E8E3DA] placeholder:text-[#8C8B88]/60 focus:outline-none focus:border-[#E8E3DA] transition-colors"
                />
                <button
                  type="submit"
                  className="ml-4 py-3 px-4 border border-[#E8E3DA]/30 hover:border-[#E8E3DA] text-[0.625rem] tracking-[0.2em] uppercase text-[#E8E3DA] transition-all cursor-pointer whitespace-nowrap"
                >
                  REQUEST ACCESS
                </button>
              </form>
            )}
          </div>
        </div>

        {/* MIDDLE ROW: ARCHITECTURAL INDEX & STUDIOS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 py-16 hairline-b text-xs">
          <div>
            <div className="text-[0.625rem] tracking-[0.25em] text-[#8C8B88] uppercase mb-4">
              STUDIOS
            </div>
            <ul className="space-y-2 text-[#D1C5B1]/80 tracking-wider">
              <li>ZURICH — 47.3769° N, 8.5417° E</li>
              <li>PARIS — 48.8566° N, 2.3522° E</li>
              <li>TOKYO — 35.6762° N, 139.6503° E</li>
              <li>ROTTERDAM — 51.9244° N, 4.4777° E</li>
            </ul>
          </div>

          <div>
            <div className="text-[0.625rem] tracking-[0.25em] text-[#8C8B88] uppercase mb-4">
              SPATIAL PLATFORM
            </div>
            <ul className="space-y-2 text-[#D1C5B1]/80 tracking-wider">
              <li><a href="#studio" className="hover:text-[#E8E3DA] transition-colors">SPATIAL STUDIO</a></li>
              <li><a href="/ar-video" className="text-[#96674C] hover:text-[#E8E3DA] transition-colors font-medium">AR VIDEO [LIVE CAMERA]</a></li>
              <li><a href="#materials" className="hover:text-[#E8E3DA] transition-colors">MATERIAL LAB</a></li>
              <li><a href="#projects" className="hover:text-[#E8E3DA] transition-colors">COMMISSIONED WORKS</a></li>
              <li><span className="text-[#8C8B88]">SPATIAL XR [EARLY ATELIER]</span></li>
            </ul>
          </div>

          <div>
            <div className="text-[0.625rem] tracking-[0.25em] text-[#8C8B88] uppercase mb-4">
              COLLECTIONS & PARTNERS
            </div>
            <ul className="space-y-2 text-[#D1C5B1]/80 tracking-wider">
              <li><a href="#projects" className="hover:text-[#E8E3DA] transition-colors">FURNITURE EDITIONS</a></li>
              <li><a href="#materials" className="hover:text-[#E8E3DA] transition-colors">TACTILE ARCHIVE</a></li>
              <li><a href="#journal" className="hover:text-[#E8E3DA] transition-colors">ARCHITECTURAL ESSAYS</a></li>
              <li><span className="text-[#8C8B88]">RETAILER PORTAL ↗</span></li>
            </ul>
          </div>

          <div>
            <div className="text-[0.625rem] tracking-[0.25em] text-[#8C8B88] uppercase mb-4">
              DIRECT ARCHIVE
            </div>
            <div className="space-y-2 text-[#D1C5B1]/80 tracking-wider">
              <p>INQUIRIES: <span className="text-[#E8E3DA]">STUDIO@VERO.ARCH</span></p>
              <p>COMMISSIONS: <span className="text-[#E8E3DA]">SPATIAL@VERO.ARCH</span></p>
              <p className="pt-2 text-[0.625rem] text-[#8C8B88]">ENCRYPTED PROTOCOL 256-BIT</p>
            </div>
          </div>
        </div>

        {/* BOTTOM ROW: WORDMARK & LEGAL MINIMALISM */}
        <div className="pt-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-[0.625rem] tracking-[0.22em] text-[#8C8B88] uppercase">
          <div className="flex items-center gap-6">
            <span className="font-sans font-medium text-sm text-[#E8E3DA] tracking-[0.3em]">
              VÉRO
            </span>
            <span>© 2026 VÉRO SPATIAL COMPUTING AG</span>
          </div>

          <div className="flex items-center gap-8">
            <a href="#" className="hover:text-[#E8E3DA] transition-colors">
              PRIVACY ARCHITECTURE
            </a>
            <a href="#" className="hover:text-[#E8E3DA] transition-colors">
              TERMS OF IMMERSION
            </a>
            <a href="#" className="hover:text-[#E8E3DA] transition-colors">
              IMPRESSUM
            </a>
            <a href="/qa/assets" className="hover:text-[#D1C5B1] text-[#8C8B88]/60 transition-colors">
              QA: ASSETS
            </a>
            <a href="/qa/ar" className="hover:text-[#D1C5B1] text-[#8C8B88]/60 transition-colors">
              QA: AR LAB
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
