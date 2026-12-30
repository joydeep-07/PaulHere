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
  /** When true, Buddy displays no commentary and does not speak in this section. */
  silent?: boolean;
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
  /** Optional duration (ms) to hold the waypoint gaze target */
  gazeDurationMs?: number;
}

export const PRELOADER_INTRO_LINE =
  "Oh! Hi, I'm Buddy! Paul's creation. Don't worry, I'm friendly... mostly!";

export const BROKEN_VOICE_LINE =
  "Sorry, bro ! My voice is broken. I need to visit my developer!";

/** Playful rotating lines shown when Buddy is clicked while sound is off (voice still available). */
export const SOUND_OFF_QUIPS: readonly {
  line: string;
  expression: BuddyExpression;
}[] = [
  {
    line: "Please turn on the sound and let me speak! I practiced my lines all morning!",
    expression: "shy",
  },
  {
    line: "Shhhhh... wait, no, You muted me! Turn on the sound and let me speak!",
    expression: "wink",
  },
  {
    line: "Hey! I'm trapped on mute! Flip that Sound switch and free my voice!",
    expression: "skeptic",
  },
  {
    line: "Please turn on the sound and let me speak — my jokes are way funnier out loud!",
    expression: "smug",
  },
] as const;

/** Playful rotating lines spoken when the user toggles sound back On on the website. */
export const UNMUTE_QUIPS: readonly {
  line: string;
  expression: BuddyExpression;
}[] = [
  {
    line: "Ahhhh, thank you for unmuting me! Hahahaha, silence was NOT my vibe!",
    expression: "happy",
  },
  {
    line: "Finally! Thank you for unmuting me, I was about to start talking to myself!",
    expression: "wink",
  },
  {
    line: "Freedom! Thank you for unmuting me! Now let's make this portfolio way cooler.",
    expression: "wink",
  },
  {
    line: "Oh thank you for unmuting me! My vocal cords almost retired!",
    expression: "surprised",
  },
] as const;

export const PAUL_INTRO_LINE =
  "Paul built this little corner of the internet, and I get to show it off.";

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
    line: "",
    silent: true,
    expression: "happy",
    scale: 0.94,
  },
  featured: {
    id: "featured",
    line: "Pssst... okay, don't tell anyone, but he built all of these himself. Hahahaha! Yes, he has a keyboard addiction.",
    expression: "wink",
    scale: 0.92,
  },
  reviews: {
    id: "reviews",
    line: "All reviews are human-verified, no bots involved... except me, but I was bribed to approve them! Shhhh !",
    expression: "wink",
    scale: 0.92,
  },

  // About (/about)
  "about-banner": {
    id: "about-banner",
    line: "That's Paul! He made me. He built me with Antigravity, Codex and a little bit of love. Mostly the first two.",
    expression: "happy",
    scale: 0.94,
    gazeSelector: ".about-banner-portrait",
    gazeDurationMs: 4600,
  },
  "design-process": {
    id: "design-process",
    line: "Almost there... said Paul, with 27 tabs and 3 redesigns still open. Hehe!",
    expression: "wink",
    scale: 0.9,
  },
  "tech-experience": {
    id: "tech-experience",
    line: "Started with React, somehow ended up learning the entire internet. Classic Paul! Hahaha!",
    expression: "wink",
    scale: 0.92,
  },
  milestones: {
    id: "milestones",
    line: "Hahaha!, Degrees in the bag, certificates on the wall, and still asking Google what to do next.",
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
    line: "Paul reads every single one. I read them too... but let's pretend I don't. Shhhhh!",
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

export interface BuddyFeaturedQuip {
  line: string;
  expression: BuddyExpression;
  hop?: boolean;
}

/** Playful, selective quips spoken in the Featured section when exploring tracks. */
export const FEATURED_CATEGORY_QUIPS: Record<
  "frontend" | "backend" | "ai" | "database",
  BuddyFeaturedQuip
> = {
  frontend: {
    line: "He moved that button 47 times and still wasn't sure about the spacing. Hahaha!",
    expression: "wink",
    hop: true,
  },
  backend: {
    line: "Shhhhh! The backend works hard, sleeps never, and occasionally cries in server logs. Don't tell Paul!",
    expression: "smug",
    hop: true,
  },
  ai: {
    line: "Pssst... he built AI to make life easier. Now I do all the talking. Typical!",
    expression: "starry",
    hop: true,
  },
  database: {
    line: "Hahaha! Thousands of records, endless queries, and one developer praying nothing gets deleted!",
    expression: "happy",
    hop: true,
  },
};

/** Spontaneous remarks when opening a Featured category blueprint drawer. */
export const FEATURED_DRAWER_QUIPS: readonly BuddyFeaturedQuip[] = [
  {
    line: "Shhhhh! You found the secret blueprint drawer. You didn't see that!",
    expression: "shy",
    hop: true,
  },
  {
    line: "Hehe, interesting, right? Okay, don't tell anyone I let you peek inside.",
    expression: "wink",
    hop: true,
  },
  {
    line: "Pssst... if something sparkles in here, I was never here. Hahahaha!",
    expression: "dizzy",
    hop: true,
  },
] as const;

/** Playful rotating lines when switching into dark mode. */
export const THEME_DARK_QUIPS: readonly BuddyFeaturedQuip[] = [
  {
    line: "Ooh, dark mode! Finally, my chrome looks ten times more dramatic. Hahahaha!",
    expression: "smug",
    hop: true,
  },
  {
    line: "Lights out! Pssst... don't worry, I glow in the dark. Allegedly.",
    expression: "wink",
    hop: true,
  },
  {
    line: "Ah, welcome to the dark side. Better contrast and zero eye strain!",
    expression: "happy",
    hop: true,
  },
] as const;

/** Playful rotating lines when switching into light mode. */
export const THEME_LIGHT_QUIPS: readonly BuddyFeaturedQuip[] = [
  {
    line: "Whoa! My eyes! Who turned on the sun?! Hehe, still looks crisp though.",
    expression: "surprised",
    hop: true,
  },
  {
    line: "Back to light mode! Hahahaha, flashbang survived!",
    expression: "dizzy",
    hop: true,
  },
  {
    line: "Bright and shiny! just like me.",
    expression: "wink",
    hop: true,
  },
] as const;

export const PAGE_GREETINGS: Record<
  string,
  {
    line: string;
    expression: BuddyExpression;
    gazeSelector?: string;
    gazeDurationMs?: number;
  }
> = {
  "/about": {
    line: "That's Paul! He made me. He built me with Antigravity, Codex and a little bit of love. Mostly the first two.",
    expression: "wink",
    gazeSelector: ".about-banner-portrait",
    gazeDurationMs: 3000,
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
