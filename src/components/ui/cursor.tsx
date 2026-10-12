"use client";

import React, { useEffect, useState } from "react";

export const CustomCursor: React.FC = () => {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [isPointer, setIsPointer] = useState(false);
  const [customText, setCustomText] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Only run on desktop/devices with fine pointer
    if (typeof window === "undefined" || window.matchMedia("(pointer: coarse)").matches) {
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      if (!isVisible) setIsVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Check if hovering interactive or contextual element
      const interactiveEl = target.closest("button, a, input, select, [role='button']");
      const contextualLabel = target.closest("[data-cursor-label]");

      if (contextualLabel) {
        setCustomText(contextualLabel.getAttribute("data-cursor-label"));
        setIsPointer(true);
      } else if (interactiveEl) {
        setCustomText(null);
        setIsPointer(true);
      } else {
        setCustomText(null);
        setIsPointer(false);
      }
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
    };
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div
      className="fixed pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 transition-transform duration-75 ease-out will-change-transform"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
      }}
    >
      {customText ? (
        <div className="bg-[#111216]/90 backdrop-blur-md border border-[#E8E3DA]/30 px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-2xl transition-all duration-300">
          <span className="text-[0.625rem] font-sans tracking-[0.2em] uppercase text-[#E8E3DA] whitespace-nowrap">
            {customText}
          </span>
        </div>
      ) : (
        <div
          className={`rounded-full transition-all duration-300 ease-out border border-[#E8E3DA]/40 ${
            isPointer
              ? "w-8 h-8 bg-[#E8E3DA]/10 backdrop-blur-[1px] scale-110 border-[#E8E3DA]/60"
              : "w-2 h-2 bg-[#E8E3DA]/90 border-transparent"
          }`}
        />
      )}
    </div>
  );
};
