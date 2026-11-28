import React from "react";
import Link from "next/link";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  href?: string;
}

export function Button({
  children,
  variant = "outline",
  size = "md",
  className = "",
  href,
  ...props
}: ButtonProps) {
  const baseStyles =
    "group inline-flex items-center justify-center rounded-full font-medium tracking-[0.12em] uppercase transition-[border-color,color,background-color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] transform-gpu focus:outline-none disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

  const sizeStyles = {
    sm: "px-5 sm:px-6 py-2 sm:py-2.5 text-[10px]",
    md: "px-7 sm:px-9 md:px-10 py-3 sm:py-3.5 text-[10px] sm:text-xs",
    lg: "px-9 sm:px-11 md:px-12 py-3.5 sm:py-4 text-xs sm:text-sm",
  };

  const variantStyles = {
    primary:
      "bg-[var(--accent-primary)] text-black border border-[var(--accent-primary)] hover:opacity-90",
    secondary:
      "bg-[var(--bg-secondary)] text-[var(--text-main)] border border-[var(--border-light)] hover:border-[var(--accent-primary)]/40 hover:text-[var(--accent-primary)]",
    outline:
      "border border-[var(--border-light)] text-[var(--text-main)] hover:border-[var(--accent-primary)]/40 hover:text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/5",
    ghost:
      "text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/5",
  };

  const combinedClasses =
    `${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`.trim();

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

export default Button;
