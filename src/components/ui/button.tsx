import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "outline" | "solid-ivory" | "minimal" | "glass";
  size?: "sm" | "md" | "lg";
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  children: React.ReactNode;
  className?: string;
  asLink?: boolean;
  href?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = "outline",
  size = "md",
  icon,
  iconPosition = "right",
  children,
  className = "",
  asLink = false,
  href,
  ...props
}) => {
  const baseStyles =
    "inline-flex items-center justify-center font-sans tracking-[0.2em] uppercase transition-all duration-500 ease-out select-none cursor-pointer group disabled:opacity-40 disabled:pointer-events-none";

  const sizeStyles = {
    sm: "text-[0.625rem] py-2 px-4 gap-2",
    md: "text-[0.6875rem] py-3 px-6 gap-3",
    lg: "text-[0.75rem] py-4 px-8 gap-4",
  };

  const variantStyles = {
    outline:
      "bg-transparent text-[#E8E3DA] border border-[#E8E3DA]/25 hover:border-[#E8E3DA] hover:bg-[#E8E3DA]/[0.03] active:bg-[#E8E3DA]/[0.08]",
    "solid-ivory":
      "bg-[#E8E3DA] text-[#07080E] font-medium border border-[#E8E3DA] hover:bg-[#D1C5B1] hover:border-[#D1C5B1] active:opacity-90 shadow-lg shadow-black/40",
    minimal:
      "bg-transparent text-[#D1C5B1] hover:text-[#E8E3DA] p-0 underline-offset-8 hover:underline border-none",
    glass:
      "bg-white/[0.04] backdrop-blur-md text-[#E8E3DA] border border-white/[0.12] hover:bg-white/[0.08] hover:border-[#E8E3DA]/40",
  };

  const combinedClasses = `${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`;

  if (asLink && href) {
    return (
      <a href={href} className={combinedClasses}>
        {icon && iconPosition === "left" && (
          <span className="transition-transform duration-300 group-hover:-translate-x-0.5">
            {icon}
          </span>
        )}
        <span>{children}</span>
        {icon && iconPosition === "right" && (
          <span className="transition-transform duration-300 group-hover:translate-x-1">
            {icon}
          </span>
        )}
      </a>
    );
  }

  return (
    <button className={combinedClasses} {...props}>
      {icon && iconPosition === "left" && (
        <span className="transition-transform duration-300 group-hover:-translate-x-0.5">
          {icon}
        </span>
      )}
      <span>{children}</span>
      {icon && iconPosition === "right" && (
        <span className="transition-transform duration-300 group-hover:translate-x-1">
          {icon}
        </span>
      )}
    </button>
  );
};
