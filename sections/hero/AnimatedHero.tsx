"use client";

import { useRef } from "react";
import { ArrowUp } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FaReact, FaJs, FaNodeJs, FaGitAlt } from "react-icons/fa";
import {
  SiNextdotjs,
  SiTypescript,
  SiTailwindcss,
  SiGreensock,
  SiFramer,
  SiThreedotjs,
  SiExpress,
  SiMongodb,
  SiMysql,
  SiSupabase,
} from "react-icons/si";
import Button from "@/components/ui/Button";
import AccentHeader from "@/components/ui/AccentHeader";
import Slide, { SlideItem } from "@/components/ui/Slide";
import StringLine from "@/components/ui/StringLine";
import { DottedGlowBackground } from "@/components/ui/dotted-glow-background";

interface SocialLink {
  name: string;
  url: string;
}

const socialLinks: SocialLink[] = [
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/in/joydeep-paul-06b37926a",
  },
  {
    name: "Github",
    url: "https://github.com/joydeep-07",
  },
  {
    name: "Instagram",
    url: "https://www.instagram.com/mr.paul_16",
  },
  {
    name: "Gmail",
    url: "mailto:joydeeprnp8821@gmail.com",
  },
];

const techItems: SlideItem[] = [
  { name: "React", icon: <FaReact />, color: "var(--google-blue)" },
  { name: "Next.js", icon: <SiNextdotjs />, color: "var(--text-main)" },
  { name: "TypeScript", icon: <SiTypescript />, color: "var(--google-blue)" },
  { name: "JavaScript", icon: <FaJs />, color: "var(--google-yellow)" },
  {
    name: "Tailwind CSS",
    icon: <SiTailwindcss />,
    color: "var(--google-blue)",
  },
  { name: "GSAP", icon: <SiGreensock />, color: "var(--google-green)" },
  { name: "Framer Motion", icon: <SiFramer />, color: "var(--google-yellow)" },
  { name: "Three.js", icon: <SiThreedotjs />, color: "var(--text-main)" },
  { name: "Node.js", icon: <FaNodeJs />, color: "var(--google-green)" },
  { name: "Express.js", icon: <SiExpress />, color: "var(--text-main)" },
  { name: "MongoDB", icon: <SiMongodb />, color: "var(--google-green)" },
  { name: "MySQL", icon: <SiMysql />, color: "var(--google-blue)" },
  { name: "Supabase", icon: <SiSupabase />, color: "var(--google-green)" },
  { name: "Git", icon: <FaGitAlt />, color: "var(--google-red)" },
];

const AnimatedHero = () => {
  const containerRef = useRef<HTMLElement>(null);

  const headingClass =
    "text-[8vw] md:text-[4.5vw] leading-[1.2] font-marcellus font-light block transform-gpu will-change-transform";

  useGSAP(
    () => {
      gsap.set(".hero-availability", { y: 20, opacity: 0 });
      gsap.set(".hero-title-line", { yPercent: 120 });
      gsap.set(".hero-line", { scaleX: 0, transformOrigin: "left center" });
      gsap.set(".slide-text-left", {
        clipPath: "polygon(0 0, 0 0, 0 100%, 0 100%)",
        x: -40,
        opacity: 0,
      });
      gsap.set(".social-btn", { y: 24, opacity: 0 });
      gsap.set(".about-btn", { y: 24, opacity: 0 });
      gsap.set(".hero-marquee", { y: 20, opacity: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "power3.inOut" },
      });

      tl.to(".hero-availability", {
        y: 0,
        opacity: 1,
        duration: 0.78,
        ease: "power3.out",
      })
        .to(
          ".hero-title-line",
          {
            yPercent: 0,
            duration: 1.05,
            stagger: 0.12,
            ease: "power3.inOut",
          },
          "-=0.2",
        )
        .to(
          ".hero-line",
          {
            scaleX: 1,
            duration: 0.95,
            ease: "power3.out",
          },
          "-=0.35",
        )
        .to(
          ".slide-text-left",
          {
            clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
            x: 0,
            opacity: 1,
            duration: 1.25,
            ease: "expo.out",
          },
          "-=0.45",
        )
        .to(
          ".social-btn",
          {
            y: 0,
            opacity: 1,
            duration: 0.95,
            stagger: 0.09,
            ease: "expo.out",
            clearProps: "transform,opacity",
          },
          "-=0.55",
        )
        .to(
          ".about-btn",
          {
            y: 0,
            opacity: 1,
            duration: 0.95,
            ease: "expo.out",
            clearProps: "transform,opacity",
          },
          "-=0.65",
        )
        .to(
          ".hero-marquee",
          {
            y: 0,
            opacity: 1,
            duration: 1.0,
            ease: "power2.inOut",
            clearProps: "transform,opacity",
          },
          "-=0.5",
        );
    },
    { scope: containerRef },
  );

  return (
    <section
      ref={containerRef}
      id="home"
      className="relative w-full overflow-hidden"
    >
      <div className="relative z-10">
        {/* HERO CONTENT */}
        <div className="  mx-auto md:px-12 px-5">
          <div className="hero-availability flex items-center gap-3 pb-4 transform-gpu will-change-[transform,opacity]">
            <AccentHeader
              text="Hey, It's me Paul"
              blueWidth="4px"
              greenWidth="4px"
              yellowWidth="4px"
              redWidth="4px"
            />
          </div>
          <div className="border h-[580px] "></div>
        </div>

        {/* Tech Stack Marquee */}
        <div className="hero-marquee relative bg-[var(--bg-main)] w-full">
          <div className="relative z-20">
            <StringLine
              width="100%"
              color="color-mix(in srgb, var(--border-subtle) 50%, transparent)"
              strokeWidth={1}
            />
          </div>

          <div className="relative z-10 py-6">
            <Slide items={techItems} speed={30} />
          </div>

          <div className="relative z-20">
            <StringLine
              width="100%"
              color="color-mix(in srgb, var(--border-subtle) 50%, transparent)"
              strokeWidth={1}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default AnimatedHero;
