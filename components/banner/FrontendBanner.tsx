import React from "react";

interface BannerProps {
  className?: string;
}

const FrontendBanner: React.FC<BannerProps> = ({ className = "" }) => {
  return (
    <div
      className={`relative flex h-full w-full flex-col justify-start overflow-hidden bg-[#f8fafc] px-6 py-5 text-[#0f172a] select-none sm:px-8 sm:py-6 md:px-10 md:py-7 ${className}`}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap');
      `}</style>

      {/* Organic Mesh Gradient Background using hardcoded Google brand colors */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(125deg, #e8f1fe 0%, #eaf7ee 42%, #fef9e7 76%, #fdecea 100%)",
          }}
        />
        <div
          className="absolute -top-[20%] -right-[10%] h-[135%] w-[68%] rounded-full opacity-55 blur-[55px]"
          style={{
            background:
              "radial-gradient(circle at 45% 45%, #34A853 0%, #FBBC05 55%, transparent 80%)",
            transform: "rotate(-14deg)",
          }}
        />
        <div
          className="absolute top-[10%] left-[32%] h-[95%] w-[55%] rounded-full opacity-45 blur-[65px]"
          style={{
            background:
              "radial-gradient(circle, #FBBC05 0%, rgba(251, 188, 5, 0) 72%)",
          }}
        />
        <div
          className="absolute -bottom-[25%] left-[12%] h-[85%] w-[52%] rounded-full opacity-50 blur-[50px]"
          style={{
            background:
              "radial-gradient(circle, #4285F4 0%, #e8f1fe 55%, transparent 75%)",
          }}
        />
        <div
          className="absolute -top-[15%] -left-[10%] h-[75%] w-[50%] rounded-full opacity-35 blur-[60px]"
          style={{
            background: "radial-gradient(circle, #EA4335 0%, transparent 70%)",
          }}
        />
      </div>

      {/* Top Metadata Strip */}
      <header
        className="relative z-10 flex w-full items-center justify-end gap-6 text-[11px] font-semibold tracking-[0.06em] uppercase sm:gap-10 sm:text-xs"
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          color: "#334155",
        }}
      >
        <span style={{ color: "#4285F4" }}>FRONTEND</span>
        <span style={{ color: "#EA4335" }}>//01</span>
        <span style={{ color: "#34A853" }}>30-11-2026</span>
      </header>

      {/* Center Editorial Headline */}
      <div className="relative z-10 py-7">
        <h1
          className="flex flex-col leading-[0.88] tracking-[-0.04em]"
          style={{ color: "#0f172a" }}
        >
          <span className="flex flex-wrap items-baseline">
            <span
              className="pr-[0.08em] text-4xl font-normal italic sm:text-6xl md:text-7xl"
              style={{
                fontFamily: "'Instrument Serif', Georgia, serif",
                color: "#4285F4",
              }}
            >
              modern
            </span>
            <span
              className="text-4xl font-medium tracking-[-0.045em] sm:text-5xl md:text-6xl lg:text-7xl"
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                color: "#0f172a",
              }}
            >
              frontend
            </span>
          </span>
          <span
            className="text-4xl font-medium tracking-[-0.045em] sm:text-5xl md:text-6xl lg:text-7xl"
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              color: "#34A853",
            }}
          >
            engineering
          </span>
        </h1>
      </div>

      {/* Bottom Right Caption */}
      <footer
        className="relative z-10 flex w-full justify-end"
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          color: "#334155",
        }}
      >
        <div className="text-right text-[11px] leading-[1.25] font-medium tracking-[-0.01em] sm:text-xs">
          <p style={{ color: "#b45309" }}>Interactive interfaces</p>
          <p className="inline-flex items-center justify-end gap-1.5">
            <span style={{ color: "#1e293b" }}>and scalable UI</span>
            <svg
              width="10"
              height="10"
              viewBox="0 0 12 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="inline-block translate-y-[0.5px]"
              style={{ color: "#EA4335" }}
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
