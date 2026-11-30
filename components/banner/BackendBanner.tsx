import React from "react";

interface BannerProps {
  className?: string;
}

const BackendBanner: React.FC<BannerProps> = ({ className = "" }) => {
  return (
    <div
      className={`relative flex h-full w-full items-center justify-center bg-zinc-950 text-white ${className}`}
    >
      BackendBanner
    </div>
  );
};

export default BackendBanner;
