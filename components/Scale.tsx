"use client";

import React, { useEffect, useState } from "react";

const Scale: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const scrollHeight =
        document.documentElement.scrollHeight - window.innerHeight;

      setProgress(scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="hidden md:block fixed right-0 top-0 z-50 h-screen w-[2px] pointer-events-none"
    >
      <div
        className="w-full bg-[var(--accent-primary)] origin-top transition-[height] duration-100"
        style={{ height: `${progress}%` }}
      />
    </div>
  );
};

export default Scale;
