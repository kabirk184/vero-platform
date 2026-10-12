import React from "react";
import Image from "next/image";

interface ImageFrameProps {
  src: string;
  alt: string;
  aspectRatio?: "16/9" | "4/3" | "1/1" | "3/4" | "21/9";
  caption?: string;
  location?: string;
  cursorLabel?: string;
  className?: string;
  priority?: boolean;
}

export const ImageFrame: React.FC<ImageFrameProps> = ({
  src,
  alt,
  aspectRatio = "16/9",
  caption,
  location,
  cursorLabel = "EXPLORE →",
  className = "",
  priority = false,
}) => {
  const aspectClasses = {
    "16/9": "aspect-[16/9]",
    "4/3": "aspect-[4/3]",
    "1/1": "aspect-square",
    "3/4": "aspect-[3/4]",
    "21/9": "aspect-[21/9]",
  };

  return (
    <div
      className={`group relative overflow-hidden bg-[#0D0E12] border border-[#E8E3DA]/10 ${className}`}
      data-cursor-label={cursorLabel}
    >
      <div className={`relative w-full overflow-hidden ${aspectClasses[aspectRatio]}`}>
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 75vw, 60vw"
          className="object-cover object-center brightness-[0.92] contrast-[1.04] transition-all duration-1000 ease-out group-hover:scale-[1.03] group-hover:brightness-[0.98]"
        />

        {/* Cinematic dark vignette and warm lighting gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#07080E]/70 via-transparent to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-[#07080E]/15 mix-blend-multiply pointer-events-none" />
      </div>

      {/* Optional architectural caption */}
      {(caption || location) && (
        <div className="p-4 border-t border-[#E8E3DA]/10 flex items-center justify-between text-[0.625rem] tracking-[0.2em] uppercase text-[#8C8B88]">
          <span>{caption}</span>
          {location && <span className="text-[#9F887E]">{location}</span>}
        </div>
      )}
    </div>
  );
};
