"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSpatialExperience } from "@/components/experience/spatial-experience";
import { useCart } from "@/context/cart-context";
import { ShoppingBag } from "lucide-react";

export const Navigation: React.FC = () => {
  const { openStudio, openAR, openBriefing } = useSpatialExperience();
  const { itemCount, openCartDrawer } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "PROJECTS", href: "/#projects" },
    { name: "STUDIO", href: "/#studio", isStudioAction: true },
    { name: "YOUR SPACE", href: "/#your-space", isYourSpaceAction: true },
    { name: "PRODUCTS", href: "/products" },
    { name: "MATERIALS", href: "/#materials" },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-700 ${
          scrolled
            ? "bg-[#07080E]/85 backdrop-blur-md border-b border-[#E8E3DA]/10 py-4"
            : "bg-transparent py-7 border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
          <div className="flex items-center">
            <Link
              href="/"
              className="text-base tracking-[0.32em] font-sans font-medium text-[#E8E3DA] hover:text-white transition-colors duration-300 select-none uppercase"
            >
              VÉRO
            </Link>
            <span className="hidden sm:inline-block ml-3 w-1.5 h-1.5 rounded-full bg-[#96674C]/60" />
            <span className="hidden lg:inline-block ml-3 text-[0.625rem] tracking-[0.25em] text-[#8C8B88] uppercase">
              Spatial Architecture
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-7 lg:gap-10">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => {
                  if (link.isStudioAction) {
                    e.preventDefault();
                    openStudio();
                  } else if (link.isYourSpaceAction) {
                    e.preventDefault();
                    openAR();
                  }
                }}
                className="text-[0.6875rem] font-sans tracking-[0.24em] text-[#D1C5B1]/75 hover:text-[#E8E3DA] transition-all duration-300 uppercase relative py-1 group cursor-pointer"
              >
                {link.name}
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#E8E3DA]/60 transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <Link
              href="/collection"
              className="hidden lg:inline-flex text-[0.6875rem] tracking-[0.22em] uppercase text-[#8C8B88] hover:text-[#E8E3DA] transition-colors"
            >
              COLLECTION
            </Link>
            <Link
              href="/ar-video"
              className="hidden sm:inline-flex text-[0.6875rem] tracking-[0.22em] uppercase text-[#96674C] hover:text-[#E8E3DA] transition-colors font-medium"
            >
              AR VIDEO
            </Link>

            {/* Cart Trigger */}
            <button
              onClick={openCartDrawer}
              className="relative p-2 text-[#E8E3DA] hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
              aria-label="Open Cart"
              title="View Cart"
            >
              <ShoppingBag className="w-4 h-4 text-[#D1C5B1]" />
              {itemCount > 0 && (
                <span className="flex items-center justify-center min-w-[18px] h-[18px] px-1 bg-[#96674C] text-[#E8E3DA] text-[0.5625rem] font-mono font-bold rounded-full">
                  {itemCount}
                </span>
              )}
            </button>

            <button
              onClick={openBriefing}
              className="hidden sm:inline-flex items-center justify-center font-sans text-[0.6875rem] tracking-[0.22em] uppercase text-[#E8E3DA] border border-[#E8E3DA]/30 hover:border-[#E8E3DA] px-5 py-2.5 rounded-full bg-transparent hover:bg-white/[0.03] transition-all duration-500 cursor-pointer"
            >
              START A PROJECT
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden flex flex-col justify-center items-end gap-1.5 w-8 h-8 text-[#E8E3DA] p-1 cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              <span
                className={`h-[1px] bg-[#E8E3DA] transition-all duration-300 ${
                  mobileMenuOpen ? "w-6 rotate-45 translate-y-[7px]" : "w-6"
                }`}
              />
              <span
                className={`h-[1px] bg-[#E8E3DA] transition-all duration-300 ${
                  mobileMenuOpen ? "opacity-0" : "w-4"
                }`}
              />
              <span
                className={`h-[1px] bg-[#E8E3DA] transition-all duration-300 ${
                  mobileMenuOpen ? "w-6 -rotate-45 -translate-y-[7px]" : "w-5"
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-[#07080E]/95 backdrop-blur-xl md:hidden pt-28 px-8 flex flex-col justify-between pb-12 animate-in fade-in duration-300">
          <div className="space-y-8">
            <div className="text-[0.625rem] tracking-[0.3em] uppercase text-[#8C8B88]">
              Index / Navigation
            </div>
            <nav className="flex flex-col space-y-6">
              {[...navLinks, { name: "AR VIDEO", href: "/ar-video" }, { name: "CART", href: "/cart" }, { name: "COLLECTION", href: "/collection" }].map((link, idx) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => {
                    setMobileMenuOpen(false);
                    if ("isStudioAction" in link && link.isStudioAction) {
                      e.preventDefault();
                      openStudio();
                    } else if ("isYourSpaceAction" in link && link.isYourSpaceAction) {
                      e.preventDefault();
                      openAR();
                    }
                  }}
                  className="font-serif text-3xl text-[#E8E3DA] hover:text-[#D1C5B1] transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span>{link.name}</span>
                  <span className="text-xs font-mono text-[#96674C]">
                    0{idx + 1}
                  </span>
                </a>
              ))}
            </nav>
          </div>

          <div className="space-y-4 pt-8 border-t border-[#E8E3DA]/10">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openBriefing();
              }}
              className="w-full text-center py-4 font-sans text-xs tracking-[0.24em] uppercase text-[#07080E] bg-[#E8E3DA] rounded-full font-medium"
            >
              START A PROJECT →
            </button>
            <div className="flex justify-between text-[0.625rem] tracking-[0.2em] text-[#8C8B88] uppercase pt-2">
              <span>ZURICH</span>
              <span>PARIS</span>
              <span>TOKYO</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
