import React from "react";

interface BannerProps {
  className?: string;
}

const DatabaseBanner: React.FC<BannerProps> = ({ className = "" }) => {
  return (
    <div
      className={`relative flex h-full w-full items-center justify-center bg-zinc-950 text-white ${className}`}
    >
      DatabaseBanner
    </div>
  );
};

export default DatabaseBanner;
