import React from "react";

interface AccentHeaderProps {
  text: string;
  blueWidth?: string;
  greenWidth?: string;
  yellowWidth?: string;
  redWidth?: string;
  fontSize?: string;
  className?: string;
}

const AccentHeader: React.FC<AccentHeaderProps> = ({
  text,
  blueWidth = "2rem",
  greenWidth = "0.75rem",
  yellowWidth = "0.75rem",
  redWidth = "0.75rem",
  fontSize,
  className = "",
}) => {
  return (
    <div className={`inline-flex items-center gap-2.5 overflow-hidden ${className}`}>
      {/* Google 4-color accent bar */}
      <div className="flex items-center gap-1.5" aria-hidden="true">
        <span
          className="h-1 rounded-full bg-[var(--google-blue)]"
          style={{ width: blueWidth }}
        />
        <span
          className="h-1 rounded-full bg-[var(--google-green)]"
          style={{ width: greenWidth }}
        />
        <span
          className="h-1 rounded-full bg-[var(--google-yellow)]"
          style={{ width: yellowWidth }}
        />
        <span
          className="h-1 rounded-full bg-[var(--google-red)]"
          style={{ width: redWidth }}
        />
      </div>

      <span
        className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--text-secondary)] sm:text-xs"
        style={fontSize ? { fontSize } : undefined}
      >
        {text}
      </span>
    </div>
  );
};

export default AccentHeader;
