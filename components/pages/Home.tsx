import { Button, Badge, Card, CardHeader, CardTitle, CardDescription } from "@/components/ui";
import Hero from "@/sections/hero/Hero";
import Reviews from "@/sections/reviews/Reviews";
import AboutMe from "@/sections/about/AboutMe";
import Featured from "@/sections/featured/Featured";

export default function Home() {
  return (
    <>
      <div className="pt-24">
        <Hero />
        <AboutMe />
        <Featured />
        <Reviews />
      </div>
    </>
  );
}
