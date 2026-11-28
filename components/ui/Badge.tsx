import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "outline" | "blue" | "success";
}

export function Badge({
  children,
  variant = "default",
  className = "",
  ...props
}: BadgeProps) {
  const baseStyles = "inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium";

  const variantStyles = {
    default: "bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200",
    secondary: "bg-neutral-200 text-neutral-900 dark:bg-neutral-700 dark:text-neutral-100",
    outline: "border border-neutral-200 text-neutral-800 dark:border-neutral-700 dark:text-neutral-200",
    blue: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
    success: "bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-300",
  };

  return (
    <span className={`${baseStyles} ${variantStyles[variant]} ${className}`.trim()} {...props}>
      {children}
    </span>
  );
}

export default Badge;
