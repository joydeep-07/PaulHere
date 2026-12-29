export type BuddyOutfit = "bare" | "dapper" | "cool";

export type BuddyExpression =
  | "neutral"
  | "happy"
  | "surprised"
  | "wink"
  | "smug"
  | "skeptic"
  | "starry"
  | "dizzy"
  | "shy";

export type BuddyProp = "none" | "espresso";

export interface BuddyOutfitMeta {
  id: BuddyOutfit;
  label: string;
  line: string;
  expression: BuddyExpression;
}

export const OUTFIT_SEQUENCE: readonly BuddyOutfitMeta[] = [
  {
    id: "dapper",
    label: "Dapper",
    line: "Top hat and bow tie. For a website. I contain multitudes.",
    expression: "smug",
  },
  {
    id: "cool",
    label: "Cool",
    line: "Shades and headphones. I’m not ignoring you. I’m just extremely famous.",
    expression: "wink",
  },
  {
    id: "bare",
    label: "Chrome",
    line: "Back to chrome again. It’s all head, all the way down.",
    expression: "happy",
  },
] as const;

export interface BuddyWaypointSpec {
  id: string;
  line: string;
  /** Optional multi-beat intro lines played cleanly in sequence */
  sequence?: readonly {
    line: string;
    expression: BuddyExpression;
    pauseMs?: number;
    /** Optional CSS selector Buddy turns to look at during this beat */
    gazeSelector?: string;
    gazeDurationMs?: number;
  }[];
  expression: BuddyExpression;
  prop?: BuddyProp;
  scale?: number;
  /** Optional CSS selector Buddy turns to look at when entering this waypoint */
  gazeSelector?: string;
}

export const PRELOADER_INTRO_LINE =
  "Oh! Hiii, I'm Buddy! Paul's creation. Don't worry, I'm friendly... mostly!";

export const PAUL_INTRO_LINE =
  "That's Paul! He made me. He built me with Antigravity, Codex and a little bit of love. Mostly the first two.";

export const BUDDY_WAYPOINTS: Record<string, BuddyWaypointSpec> = {
  // Home (/)
  hero: {
    id: "hero",
    line: PAUL_INTRO_LINE,
    expression: "surprised",
    scale: 1,
    gazeSelector: ".hero-availability",
    sequence: [
      {
        line: PAUL_INTRO_LINE,
        expression: "surprised",
        pauseMs: 420,
        gazeSelector: ".hero-availability",
        gazeDurationMs: 4600,
      },
    ],
  },
  about: {
    id: "about",
    line: "His words. The long version’s in his article, just above me. I could read that too, but I’m going to need an Coffee first.",
    expression: "dizzy",
    scale: 0.94,
  },
  featured: {
    id: "featured",
    line: "Have a look around. He built all of these himself. Yes, he has a keyboard addiction.",
    expression: "wink",
    scale: 0.92,
  },
  reviews: {
    id: "reviews",
    line: "Real humans, real words, zero bribery. I verified. My investigation skills are questionable.",
    expression: "wink",
    scale: 0.92,
  },

  // About (/about)
  "about-banner": {
    id: "about-banner",
    line: "You don't have to buy your software anymore. It can be personal, made for an audience of one or a team of forty. Let me help you build yours.",
    expression: "happy",
    scale: 0.94,
  },
  "design-process": {
    id: "design-process",
    line: "From 'Oh no, it's broken again' to 'Wait, I'm actually good at this!' in five steps.",
    expression: "wink",
    scale: 0.9,
  },
  "tech-experience": {
    id: "tech-experience",
    line: "Hit 'View All' if you dare. Paul's toolkit is growing faster than his list of unfinished side projects.",
    expression: "wink",
    scale: 0.92,
  },
  milestones: {
    id: "milestones",
    line: "Years of learning, countless late nights, and questionable amounts of coffee. His resume tells the rest!",
    expression: "smug",
    scale: 0.9,
  },

  // Projects (/projects)
  "projects-header": {
    id: "projects-header",
    line: "Pick a project, dive right in. Side effects may include curiosity, scrolling, and mild admiration.",
    expression: "wink",
    scale: 0.92,
  },

  // Contact (/contact)
  "contact-form": {
    id: "contact-form",
    line: "He reads every single one. I read them too. Please don’t tell him.",
    expression: "wink",
    scale: 0.92,
  },
  "contact-faq": {
    id: "contact-faq",
    line: "Still curious? Good news these answers won’t put you to sleep. Probably.",
    expression: "happy",
    scale: 0.9,
  },

  // Blogs (/blogs)
  "blogs-header": {
    id: "blogs-header",
    line: "His words. The long version’s right here. I could read it all too, but I’m going to need an espresso first.",
    expression: "dizzy",
    scale: 0.92,
  },
};

export const HERO_IDLE_LINE =
  "Keep scrolling, there's still a little more to discover down here!";

export const PAGE_GREETINGS: Record<string, { line: string; expression: BuddyExpression }> = {
  "/about": {
    line: "You don't have to buy your software anymore. Let me help you build yours.",
    expression: "happy",
  },
  "/projects": {
    line: "Tap any one, it opens up the whole story. Bring snacks. Proper ones.",
    expression: "starry",
  },
  "/contact": {
    line: "He reads every single one. I read them too. Please don’t tell him.",
    expression: "wink",
  },
  "/blogs": {
    line: "Espresso first, reading second.",
    expression: "dizzy",
  },
};
