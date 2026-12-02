import React from 'react'
import AboutBanner from './sections/AboutBanner'
import DesignProcess from './sections/DesignProcess';

const About = () => {
  return (
    <div className="pt-24">
      <AboutBanner/>
      <DesignProcess/>
    </div>
  );
}

export default About