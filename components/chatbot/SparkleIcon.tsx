import React from "react";

interface SparkleIconProps {
  size?: number;
  className?: string;
  animate?: boolean;
  glow?: boolean;
}

const SparkleIcon = ({
  size,
  className = "",
  animate = false,
}: SparkleIconProps) => {
  return (
    <div
      className={`flex items-center justify-center rounded-full ${className}`.trim()}
      style={size ? { width: size, height: size } : undefined}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/ai.png"
        alt=""
        loading="lazy"
        style={size ? { width: size, height: size } : undefined}
        className={`object-contain ${size ? "" : "max-h-9"} ${animate ? "animate-pulse" : ""}`.trim()}
      />
    </div>
  );
};

export default SparkleIcon;