"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  href?: string;
  showArrow?: boolean;
}

export function Button({
  children,
  variant = "outline",
  size = "md",
  className = "",
  href,
  showArrow = false,
  ...props
}: ButtonProps) {
  const baseStyles =
    "group relative inline-flex items-center justify-center overflow-hidden rounded-full font-medium uppercase tracking-[0.14em] transition-[border-color,color,background-color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.97] transform-gpu cursor-pointer";

  const sizeStyles = {
    sm: "px-5 py-2 text-[10px] sm:text-xs",
    md: "px-7 sm:px-9 md:px-10 py-3 sm:py-3.5 text-[10px] sm:text-xs",
    lg: "px-9 sm:px-11 py-4 text-xs sm:text-sm",
  };

  const variantStyles = {
    primary:
      "border border-[var(--accent-primary)] bg-[var(--accent-primary)] text-black hover:border-[var(--text-main)]",
    secondary:
      "border border-[var(--border-light)] bg-[var(--bg-secondary)] text-[var(--text-main)] hover:border-[var(--accent-primary)]",
    outline:
      "border border-[var(--border-light)] bg-transparent text-[var(--text-main)] hover:border-[var(--accent-primary)]",
    ghost:
      "border border-transparent bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-main)]",
  };

  const sweepFillColor =
    variant === "primary"
      ? "bg-[var(--text-main)]"
      : "bg-[var(--accent-primary)]";

  const hoverTextColor =
    variant === "primary" ? "text-[var(--bg-primary,#000)]" : "text-black";

  const combinedClasses =
    `${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`.trim();

  const innerContent = (
    <>
      {/* Sweeping background fill */}
      {variant !== "ghost" && (
        <span
          aria-hidden="true"
          className={`absolute inset-0 translate-y-full rounded-full ${sweepFillColor} transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0`}
        />
      )}

      {/* Rolling text stack */}
      <span className="relative z-10 inline-flex items-center gap-2 overflow-hidden">
        <span className="inline-flex items-center gap-2 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[150%]">
          {children}
          {showArrow && <ArrowUp className="w-3.5 h-3.5 rotate-45" />}
        </span>

        <span
          aria-hidden="true"
          className={`absolute inset-0 inline-flex items-center justify-center gap-2 translate-y-[150%] ${hoverTextColor} transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0`}
        >
          {children}
          {showArrow && <ArrowUp className="w-3.5 h-3.5 rotate-45" />}
        </span>
      </span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={combinedClasses}>
        {innerContent}
      </Link>
    );
  }

  return (
    <button className={combinedClasses} {...props}>
      {innerContent}
    </button>
  );
}

export default Button;
