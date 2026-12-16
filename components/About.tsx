import React from "react";
import AboutBanner from "./sections/AboutBanner";
import DesignProcess from "./sections/DesignProcess";
import TechExperience from "./sections/TechExperience";
import MilestonesAndResume from "./sections/MilestonesAndResume";
import BlogBanner from "./sections/BlogBanner";
import NewsletterSection from "./sections/NewsletterSection";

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
