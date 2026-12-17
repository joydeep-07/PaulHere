import type { CSSProperties, FC } from "react";

interface GradientTopProps {
  className?: string;
}

const topLeftWallGlowStyle: CSSProperties = {
  background: "var(--accent-gradient, #38bdf8)",
  backgroundSize: "cover",
  backgroundPosition: "top left",
  filter: "blur(56px)",
  willChange: "transform, opacity",
  WebkitMaskImage: `
    linear-gradient(to right, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.35) 55%, transparent 100%),
    linear-gradient(to bottom, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.35) 55%, transparent 100%)
  `,
  WebkitMaskComposite: "source-in",
  maskImage: `
    linear-gradient(to right, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.35) 55%, transparent 100%),
    linear-gradient(to bottom, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.35) 55%, transparent 100%)
  `,
  maskComposite: "intersect",
};

const GradientTop: FC<GradientTopProps> = ({ className = "" }) => {
  return (
    <div
      aria-hidden="true"
      style={topLeftWallGlowStyle}
      className={`absolute top-0 left-0 -z-10 w-screen md:w-[96vw] h-[70dvh] opacity-50 pointer-events-none select-none ${className}`}
    />
  );
};

export default GradientTop;
