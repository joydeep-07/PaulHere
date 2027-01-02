import { Button, Badge, Card, CardHeader, CardTitle, CardDescription } from "@/components/ui";
import Hero from "@/sections/hero/Hero";
import Reviews from "@/sections/reviews/Reviews";
import AboutMe from "@/sections/about/AboutMe";
import Featured from "@/sections/featured/Featured";
import AnimatedHero from "@/sections/hero/AnimatedHero";

export default function Home() {
  return (
    <>
      <div className="pt-24">
        <Hero />
        {/* <AnimatedHero/> */}
        <AboutMe />
        <Featured />
        <Reviews />
      </div>
    </>
  );
}
