/**
 * Every sticky note, joke and icon fact on the site lives here.
 * Edit the text freely; colours and positions are set in the pages themselves.
 */

/** Dock icons: shown the first time each one is used on a page. */
export const iconFacts = {
  controller: "Gamer by night. Ask me what I am playing.",
  chelsea: "Yes, I support Chelsea. Please be kind.",
  football: "Currently debating FIFA formations.",
  lego: "Build it, break it, rebuild it. Same as prototyping.",
};

/** Speech bubble next to the waving illustration on Home. */
export const mascotGreeting = "Hi!";

/** Home, beside the headline. */
export const homeHeroStickies = ["Gamer by night, dog lover always", "Pretending leg day is optional"];

/** Home, three research notes beside each case study (keyed by project slug). */
export const researchStickies: Record<string, string[]> = {
  "favorite-items-list-redesign": [
    "All six participants looked in Products first",
    "1.65 items per cart add, on average",
    "So: a heart button and one-click add",
  ],
  "curl-commander": [
    "Accelerometer reads every curl",
    "Haptic cue when form slips",
    "No phone, no trainer",
  ],
  "plan-it": [
    "Decisions get buried in long chats",
    "Four features, all inside the chat",
    "Tasks are claimed, never assigned",
  ],
  "starship-weather-alerts": [
    "Ten street interviews on campus",
    "50+ notes in the affinity map",
    "Five early ideas, narrowed to two",
  ],
};

/** Projects page, the note under each cover (keyed by project slug). */
export const projectStickies: Record<string, string> = {
  "curl-commander": "No phone, no trainer. Just a buzz on your wrist when form slips.",
  "favorite-items-list-redesign": "All six participants looked for Favorites in the wrong place.",
  "plan-it": "Tasks are claimed, never assigned.",
  "starship-weather-alerts": "Lights flash only for a Warning. A Watch stays steady.",
  "facelock-kiosk-privacy": "Step away and the screen locks itself.",
};

/** About, beside the headline. */
export const aboutStickies = ["Experience: 2+ years", "Based in West Lafayette", "Originally from India"];

/** About, "Off the clock". */
export const offTheClockStickies = [
  "Debating FIFA formations",
  "Pretending leg day is optional",
  "Rewatching The Office for the 7th time",
  "Gaming after dark",
  "Adjusting to Indiana winters",
  "Petting every dog I meet",
];

/** Contact, under the links. */
export const contactSticky = "Usually replies within a day. Faster if you mention dogs.";
