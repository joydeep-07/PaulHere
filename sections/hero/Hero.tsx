"use client";

import { useRef, useSyncExternalStore } from "react";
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
import BuddySeat from "@/components/buddy/BuddySeat";
import {
  getBuddySnapshot,
  subscribeBuddy,
  updateBuddyState,
} from "@/components/buddy/buddyStore";
import { emitBuddyCue } from "@/components/buddy/buddyCueBus";
import Me from "./Me";
import { easeInOut } from "framer-motion";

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

export default function Hero() {
  const containerRef = useRef<HTMLElement>(null);
  const buddy = useSyncExternalStore(
    subscribeBuddy,
    getBuddySnapshot,
    getBuddySnapshot,
  );
  const canPlayHero =
    buddy.heroRevealStarted || (buddy.preloaderDone && !buddy.preloaderActive);

  const headingClass =
    "text-[8vw] md:text-[4.5vw] leading-[1.2] font-marcellus font-light block transform-gpu will-change-transform";

  useGSAP(
    () => {
      gsap.set(".hero-availability", { y: 20, opacity: 0 });
      gsap.set(".hero-accent-line-top", {
        scaleX: 0,
        transformOrigin: "left center",
      });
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

      // Wait behind the first-visit preloader before playing the Hero choreography
      if (!canPlayHero) {
        updateBuddyState({ heroIntroReady: false });
        return;
      }

      // Keep Buddy perched in the Navbar until "Hey, It's me Paul" animates into view
      updateBuddyState({ heroIntroReady: false });

      const isSoundOff = !getBuddySnapshot().voiceEnabled;

      const tl = gsap.timeline({
        defaults: { ease: isSoundOff ? "power4.out" : "power3.inOut" },
      });

      tl.to(".hero-availability", {
        y: 0,
        opacity: 1,
        duration: isSoundOff ? 0.72 : 0.78,
        ease: "power3.out",
        onStart: () => {
          // Release Buddy and turn his gaze toward "Hey, It's me Paul" without interrupting intro speech
          updateBuddyState({ heroIntroReady: true });
          if (!isSoundOff) {
            const s = getBuddySnapshot();
            emitBuddyCue({
              type: "gaze",
              selector: ".hero-availability",
              durationMs: 3600,
              expression:
                s.preloaderPhase === "intro-flight" ? undefined : "surprised",
              hop: s.preloaderPhase !== "intro-flight",
            });
          }
        },
      })
        .to(
          ".hero-accent-line-top",
          {
            scaleX: 1,
            duration: isSoundOff ? 0.7 : 0.85,
            ease: "power3.out",
          },
          isSoundOff ? "-=0.45" : "-=0.35",
        )
        // Give "Hey, It's me Paul" breathing room only when sound is on so Buddy can look and speak
        .to(
          ".hero-title-line",
          {
            yPercent: 0,
            duration: isSoundOff ? 0.9 : 1.05,
            stagger: isSoundOff ? 0.1 : 0.12,
            ease: isSoundOff ? "expo.out" : "power3.inOut",
          },
          isSoundOff ? "-=0.45" : "+=0.85",
        )
        .to(
          ".hero-line",
          {
            scaleX: 1,
            duration: isSoundOff ? 0.8 : 0.95,
            ease: "power3.out",
          },
          isSoundOff ? "-=0.55" : "-=0.35",
        )
        .to(
          ".slide-text-left",
          {
            clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
            x: 0,
            opacity: 1,
            duration: isSoundOff ? 1.0 : 1.25,
            ease: "expo.out",
          },
          isSoundOff ? "-=0.6" : "-=0.45",
        )
        .to(
          ".social-btn",
          {
            y: 0,
            opacity: 1,
            duration: isSoundOff ? 0.78 : 0.95,
            stagger: isSoundOff ? 0.07 : 0.09,
            ease: "expo.out",
            clearProps: "transform,opacity",
          },
          isSoundOff ? "-=0.65" : "-=0.55",
        )
        .to(
          ".about-btn",
          {
            y: 0,
            opacity: 1,
            duration: isSoundOff ? 0.78 : 0.95,
            ease: "expo.out",
            clearProps: "transform,opacity",
          },
          isSoundOff ? "-=0.65" : "-=0.65",
        )
        .to(
          ".hero-marquee",
          {
            y: 0,
            opacity: 1,
            duration: isSoundOff ? 0.85 : 1.0,
            ease: isSoundOff ? "power3.out" : easeInOut,
            clearProps: "transform,opacity",
          },
          isSoundOff ? "-=0.55" : "-=0.5",
        );

      return () => {
        if (canPlayHero) {
          updateBuddyState({ heroIntroReady: true });
        }
      };
    },
    { scope: containerRef, dependencies: [canPlayHero], revertOnUpdate: true },
  );

  return (
    <section
      ref={containerRef}
      id="home"
      className="relative w-full overflow-hidden"
    >
      <DottedGlowBackground
        className="pointer-events-none mask-radial-to-65% mask-radial-at-center"
        opacity={0.3}
        gap={12}
        radius={1.6}
        colorLightVar="--color-neutral-500"
        glowColorLightVar="--color-neutral-600"
        colorDarkVar="--color-neutral-500"
        glowColorDarkVar="--color-sky-800"
        backgroundOpacity={0}
        speedMin={0.3}
        speedMax={1.6}
        speedScale={1}
      />
      <div className="relative z-10 ">
        {/* HERO CONTENT */}
        <div className="pt-0 sm:pt-5 mx-auto md:px-12 px-5 md:pt-5">
          {/* Availability */}
          <div className="hero-availability flex items-center gap-3 mb-8 sm:mb-10 md:mb-12 transform-gpu will-change-[transform,opacity]">
            <AccentHeader
              text="Hey, It's me Paul"
              blueWidth="4px"
              greenWidth="4px"
              yellowWidth="4px"
              redWidth="4px"
            />
          </div>

          {/* Heading + Buddy Guide */}
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-1 sm:gap-0">
              {/* Line 1 */}
              <div className="overflow-hidden">
                <div className="hero-title-line flex flex-wrap items-baseline gap-x-3 md:gap-x-5">
                  <span className={`${headingClass} text-[var(--text-main)]`}>
                    Crafting
                  </span>
                  <span
                    className={`${headingClass} text-[var(--google-green)]`}
                  >
                    purpose driven
                  </span>
                </div>
              </div>

              {/* Line 2 */}
              <div className="overflow-hidden">
                <div className="hero-title-line flex flex-wrap items-baseline gap-x-3 md:gap-x-5">
                  <span
                    className={`${headingClass} text-[var(--google-green)]`}
                  >
                    experiences
                  </span>
                  <span className={`${headingClass} text-[var(--text-main)]`}>
                    that inspire
                  </span>
                </div>
              </div>

              {/* Line 3 */}
              <div className="overflow-hidden">
                <span
                  className={`hero-title-line ${headingClass} text-[var(--text-main)]`}
                >
                  &amp; engage.
                </span>
              </div>
            </div>

            <div className="hidden lg:flex lg:pb-3 lg:pr-4 shrink-0">
              <BuddySeat id="hero" align="right" spotSize={92} />
            </div>
          </div>

          {/* Description */}
          <div className="mt-10 sm:mt-12 md:mt-16 flex items-start gap-5">
            <div className="hero-line hidden sm:block md:w-3xl h-px bg-[var(--border-light)] mt-3 shrink-0 transform-gpu will-change-transform" />

            <div className="overflow-hidden">
              <p className="slide-text-left max-w-2xl text-justify text-xs sm:text-sm md:text-sm md:max-w-xl text-[var(--text-secondary)] leading-relaxed transform-gpu will-change-[transform,clip-path,opacity]">
                I work with brands globally to build pixel-perfect, engaging,
                and accessible digital experiences that drive results and
                achieve business goals.
              </p>
            </div>
          </div>

          {/* Bottom Content */}
          <div className="mt-10 sm:mt-12 md:mt-16 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-8">
            {/* Social Links */}
            <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 md:gap-x-7 gap-y-3 group pointer-events-none">
              {socialLinks.map((item) => (
                <a
                  key={item.name}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-btn pointer-events-auto group/item flex items-center gap-1.5 text-[10px] sm:text-xs md:text-sm font-medium uppercase text-[var(--text-main)] opacity-100 transition-[opacity,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-40 hover:!opacity-100 hover:text-[var(--google-blue)] transform-gpu"
                >
                  <ArrowUp className="w-3 h-3 md:w-3.5 md:h-3.5 rotate-45 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5" />
                  <span>{item.name}</span>
                </a>
              ))}
            </div>

            {/* About Button */}
            <Button
              href="/about"
              variant="outline"
              size="md"
              className="about-btn hidden md:inline-flex"
            >
              About Me
            </Button>
          </div>
        </div>

        {/* Tech Stack Marquee */}
        <div className="hero-marquee relative bg-[var(--bg-main)] w-screen mt-12 sm:mt-16 md:mt-20">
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
        {/* <Me /> */}
      </div>
    </section>
  );
}
