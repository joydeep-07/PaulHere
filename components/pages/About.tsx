import React from "react";
import AboutBanner from "@/sections/about/AboutBanner";
import DesignProcess from "@/sections/about/DesignProcess";
import TechExperience from "@/sections/about/TechExperience";
import MilestonesAndResume from "@/sections/about/MilestonesAndResume";
import BlogBanner from "@/sections/blog/BlogBanner";
import NewsletterSection from "@/sections/blog/NewsletterSection";

const About = () => {
  return (
    <div className="pt-12 md:pt-24">
      <AboutBanner />
      <DesignProcess />
      <TechExperience />
      <MilestonesAndResume />
      {/* <BlogBanner /> */}
      {/* <NewsletterSection /> */}
    </div>
  );
};

export default About;
