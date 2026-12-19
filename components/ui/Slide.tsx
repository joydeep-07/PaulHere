"use client";

import React from "react";
import { motion } from "framer-motion"; // or "motion/react" if using the newer motion package

export interface SlideItem {
  name: string;
  icon: React.ReactNode;
  color?: string;
}

export interface SlideProps {
  items?: SlideItem[];
  speed?: number;
  reverse?: boolean;
  className?: string;
}

const Slide: React.FC<SlideProps> = ({
  items = [],
  speed = 25,
  reverse = false,
  className = "",
}) => {
  if (!items.length) return null;

  // Two identical tracks ensure a seamless -50% -> 0% or 0% -> -50% loop
  const trackItems = [...items, ...items];

  return (
    <div
      className={`relative w-screen ${className}`.trim()}
    >
      <motion.div
        className="flex w-max will-change-transform"
        initial={{ x: reverse ? "-50%" : "0%" }}
        animate={{ x: reverse ? "0%" : "-50%" }}
        transition={{
          repeat: Infinity,
          repeatType: "loop",
          duration: speed,
          ease: "linear",
        }}
      >
        {trackItems.map((item, index) => (
          <div
            key={`${item.name}-${index}`}
            className="group px-6 sm:px-8 flex items-center gap-3 shrink-0 whitespace-nowrap text-xs sm:text-sm md:text-base font-medium tracking-wide text-[var(--text-main)] transition-colors duration-300 hover:text-[var(--google-blue)]"
          >
            {/* Icon */}
            <span
              className="inline-flex items-center justify-center text-lg leading-none transition-transform duration-300 group-hover:scale-110"
              style={{ color: item.color ?? "var(--text-main)" }}
              aria-hidden="true"
            >
              {item.icon}
            </span>

            {/* Text */}
            <span>{item.name}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default Slide;
