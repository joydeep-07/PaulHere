import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "outline" | "accent" | "blue" | "green" | "red" | "yellow";
}

export function Badge({
  children,
  variant = "default",
  className = "",
  ...props
}: BadgeProps) {
  const baseStyles = "inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium transition-colors";

  const variantStyles = {
    default: "bg-[var(--bg-secondary)] text-[var(--text-main)] border border-[var(--border-light)]",
    secondary: "bg-[var(--border-light)] text-[var(--text-main)]",
    outline: "border border-[var(--border-light)] text-[var(--text-secondary)]",
    accent: "bg-[var(--accent-primary)] text-white",
    blue: "bg-[var(--google-blue)]/15 text-[var(--google-blue)]",
    green: "bg-[var(--google-green)]/15 text-[var(--google-green)]",
    red: "bg-[var(--google-red)]/15 text-[var(--google-red)]",
    yellow: "bg-[var(--google-yellow)]/20 text-[var(--google-yellow)]",
  };

  return (
    <span className={`${baseStyles} ${variantStyles[variant]} ${className}`.trim()} {...props}>
      {children}
    </span>
  );
}

export default Badge;
