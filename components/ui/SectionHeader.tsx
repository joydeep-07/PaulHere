import React from "react";
import AccentHeader from "./AccentHeader";

/**
 * Standard About-page section heading classes (`InstrumentSerif`).
 * Shared across all page and section headings (excluding Hero).
 */
export const SECTION_HEADING_CLASSES =
  "font-instrument-serif text-4xl leading-tight tracking-[0.02em] text-[var(--text-main)] sm:text-5xl";

export const SECTION_SUBHEADING_CLASSES =
  "font-instrument-serif text-2xl leading-tight tracking-[0.02em] text-[var(--text-main)] sm:text-3xl";

export interface SectionHeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: "h1" | "h2" | "h3";
  variant?: "primary" | "sub";
}

export function SectionHeading({
  as: Tag = "h2",
  variant = "primary",
  className = "",
  children,
  ...props
}: SectionHeadingProps) {
  const baseClass =
    variant === "sub" ? SECTION_SUBHEADING_CLASSES : SECTION_HEADING_CLASSES;
  return (
    <Tag className={`${baseClass} ${className}`.trim()} {...props}>
      {children}
    </Tag>
  );
}

export interface SectionHeaderProps {
  title: React.ReactNode;
  description?: string;
  badge?: string;
  className?: string;
}

export function SectionHeader({
  title,
  description,
  badge,
  className = "",
}: SectionHeaderProps) {
  return (
    <div className={`space-y-4 mb-12 ${className}`.trim()}>
      {badge && (
        <AccentHeader
          text={badge}
          blueWidth="4px"
          greenWidth="4px"
          yellowWidth="4px"
          redWidth="4px"
        />
      )}
      <h1 className={SECTION_HEADING_CLASSES}>{title}</h1>
      {description && (
        <p className="text-xs sm:text-sm leading-[1.9] text-[var(--text-secondary)] max-w-2xl">
          {description}
        </p>
      )}
    </div>
  );
}

export default SectionHeader;
