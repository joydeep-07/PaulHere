"use client";

import React from "react";
import Link from "next/link";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  href?: string;
  variant?: "primary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  className?: string;
}

export default function Button({
  href,
  variant = "outline",
  size = "md",
  children,
  className = "",
  ...props
}: ButtonProps) {
  const baseStyles =
    "items-center justify-center rounded-full font-medium uppercase tracking-wider transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer";

  const variants = {
    primary:
      "bg-[var(--accent-primary)] text-black hover:opacity-90",
    outline:
      "border border-[var(--border-light)] text-[var(--text-main)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]",
    ghost:
      "text-[var(--text-main)] hover:text-[var(--accent-primary)]",
  };

  const sizes = {
    sm: "px-4 py-2 text-xs",
    md: "px-6 py-2.5 text-xs md:text-sm",
    lg: "px-8 py-3.5 text-sm md:text-base",
  };

  const combinedClasses = `${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={combinedClasses}>
        {children}
      </Link>
    );
  }

  return (
    <button className={combinedClasses} {...props}>
      {children}
    </button>
  );
}