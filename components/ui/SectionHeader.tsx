import React from "react";
import Badge from "./Badge";

export interface SectionHeaderProps {
  title: string;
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
      {badge && <Badge variant="green">{badge}</Badge>}
      <h1 className="text-4xl font-bold tracking-tight text-[var(--text-main)]">
        {title}
      </h1>
      {description && (
        <p className="text-lg text-[var(--text-secondary)] max-w-2xl">
          {description}
        </p>
      )}
    </div>
  );
}

export default SectionHeader;
