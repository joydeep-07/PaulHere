import React from "react";

interface BannerProps {
  className?: string;
}

const FrontendBanner: React.FC<BannerProps> = ({ className = "" }) => {
  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#d4f7e8] px-6 py-5 text-[#0a0a0a] select-none sm:px-8 sm:py-6 md:px-10 md:py-7 ${className}`}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap');
      `}</style>

      {/* Organic Mesh Gradient Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(125deg, #aef5f0 0%, #dcfbe8 38%, #a6e22e 72%, #74b816 100%)",
          }}
        />
        <div
          className="absolute -top-[20%] -right-[10%] h-[135%] w-[68%] rounded-full opacity-95 blur-[55px]"
          style={{
            background:
              "radial-gradient(circle at 45% 45%, #76c802 0%, #5da800 55%, transparent 80%)",
            transform: "rotate(-14deg)",
          }}
        />
        <div
          className="absolute top-[10%] left-[32%] h-[95%] w-[55%] rounded-full opacity-80 blur-[65px]"
          style={{
            background:
              "radial-gradient(circle, #b5f21d 0%, rgba(181, 242, 29, 0) 72%)",
          }}
        />
        <div
          className="absolute -bottom-[25%] left-[12%] h-[85%] w-[52%] rounded-full opacity-90 blur-[50px]"
          style={{
            background:
              "radial-gradient(circle, #e8fdf0 0%, #c6f7e2 50%, transparent 75%)",
          }}
        />
        <div
          className="absolute -top-[15%] -left-[10%] h-[75%] w-[50%] rounded-full opacity-75 blur-[60px]"
          style={{
            background: "radial-gradient(circle, #9ff0ec 0%, transparent 70%)",
          }}
        />
      </div>

      {/* Top Metadata Strip (shifted right slightly so it clears the card badge) */}
      <header
        className="relative z-10 flex w-full items-center justify-end gap-6 text-[11px] font-semibold tracking-[0.06em] uppercase sm:gap-10 sm:text-xs"
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      >
        <span>FRONTEND</span>
        <span>//01</span>
        <span>30-11-2026</span>
      </header>

      {/* Center Editorial Headline scaled for 300px-400px banner height */}
      <div className="relative z-10 my-auto py-2">
        <h1 className="flex flex-col leading-[0.88] tracking-[-0.04em] text-[#050505]">
          <span className="flex flex-wrap items-baseline">
            <span
              className="pr-[0.08em] text-4xl font-normal italic sm:text-6xl md:text-7xl"
              style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
            >
              modern
            </span>
            <span
              className="text-4xl font-medium tracking-[-0.045em] sm:text-5xl md:text-6xl lg:text-7xl"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              frontend
            </span>
          </span>
          <span
            className="text-4xl font-medium tracking-[-0.045em] sm:text-5xl md:text-6xl lg:text-7xl"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            engineering
          </span>
        </h1>
      </div>

      {/* Bottom Right Caption */}
      <footer
        className="relative z-10 flex w-full justify-end"
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      >
        <div className="text-right text-[11px] leading-[1.25] font-medium tracking-[-0.01em] sm:text-xs">
          <p>Interactive interfaces</p>
          <p className="inline-flex items-center justify-end gap-1.5">
            <span>and scalable UI</span>
            <svg
              width="10"
              height="10"
              viewBox="0 0 12 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="inline-block translate-y-[0.5px]"
              aria-hidden="true"
            >
              <path
                d="M2.5 2.5L9.5 9.5M9.5 9.5V3.5M9.5 9.5H3.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="square"
              />
            </svg>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default FrontendBanner;
