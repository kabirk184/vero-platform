import React from "react";

interface BadgeProps {
  children: React.ReactNode;
  sceneIndex?: string;
  variant?: "subtle" | "outline" | "terracotta" | "dark";
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  sceneIndex,
  variant = "subtle",
  className = "",
}) => {
  const variantStyles = {
    subtle: "text-[#8C8B88] border-none bg-transparent",
    outline: "text-[#D1C5B1] border border-[#E8E3DA]/15 bg-[#111216]/50 px-2.5 py-1",
    terracotta: "text-[#96674C] border border-[#96674C]/30 bg-[#96674C]/10 px-2.5 py-1",
    dark: "text-[#8C8B88] bg-[#0D0E12] border border-white/5 px-2.5 py-1",
  };

  return (
    <div
      className={`inline-flex items-center gap-2 font-sans text-[0.625rem] tracking-[0.25em] uppercase select-none ${variantStyles[variant]} ${className}`}
    >
      {sceneIndex && (
        <span className="text-[#96674C] font-mono tracking-normal">
          [{sceneIndex}]
        </span>
      )}
      <span>{children}</span>
    </div>
  );
};
