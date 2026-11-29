import { Button, Badge, Card, CardHeader, CardTitle, CardDescription } from "@/components/ui";
import Hero from "./sections/Hero";
import Reviews from "./sections/Reviews";
import AboutMe from "./sections/AboutMe";
import Featured from "./sections/Featured";

export default function Home() {
  return (
   <>
   <Hero/>
   <AboutMe/>
   <Featured/>
   <Reviews/>
   </>
  );
}
