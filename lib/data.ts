import type { Anchor, TinyAnchorState } from "./types";

export const PRESET_ANCHORS: Anchor[] = [
  { id: "dishes", title: "After I wash the breakfast dishes", sub: "Morning, kitchen, already standing" },
  { id: "laptop", title: "After I close my laptop", sub: "End of work, a natural full stop" },
  { id: "dinner", title: "After dinner cleanup", sub: "Evening reset for the whole home" },
  { id: "phone", title: "After I put my phone down at night", sub: "The last scroll of the day" },
  { id: "coffee", title: "While my coffee brews", sub: "Two idle minutes, every morning" },
  { id: "shoes", title: "After I take my shoes off at home", sub: "Crossing the threshold, day done" },
];

export interface Suggestion {
  action: string;
  minimum: string;
}

export const CATEGORIES: Record<string, Suggestion[]> = {
  Learning: [
    { action: "Say five new English words out loud, with one sentence each", minimum: "Say one new word out loud" },
    { action: "Write down the one small tool or prompt you will test today", minimum: "Write one word: today's topic" },
    { action: "Solve one tiny logic puzzle on paper", minimum: "Read the puzzle once, slowly" },
  ],
  Movement: [
    { action: "Do slow squats for one minute, easy pace", minimum: "Stand up and stretch once" },
    { action: "Walk around your home until the timer ends", minimum: "Walk to the window and back" },
    { action: "One minute of gentle shoulder and neck mobility", minimum: "Roll your shoulders five times" },
  ],
  Reading: [
    { action: "Read one page of your paper book", minimum: "Read one paragraph" },
    { action: "Re-read yesterday's page and underline one line", minimum: "Open the book to the bookmark" },
  ],
  Mindfulness: [
    { action: "Sit and follow your breath for one minute", minimum: "Take three slow breaths" },
    { action: "Name five sounds you can hear right now", minimum: "Name one sound" },
  ],
  Creating: [
    { action: "Write three plain lines: tried what, stuck where, felt how", minimum: "Write one line, any line" },
    { action: "Sketch today's idea in one rough drawing", minimum: "Draw one shape" },
    { action: "Practice calligraphy: fill one line, stroke by stroke", minimum: "Write a single stroke, slowly" },
  ],
};

export const AFFIRMATIONS = [
  "You started. That was the whole hard part — and you did it.",
  "One anchored minute, done. Small is not a compromise; small is the design.",
  "Future-you just got a little stronger. Nicely anchored.",
  "That counts. Fully. Minimum or maximum, starting is starting.",
  "You kept a promise to yourself — the tiniest, most keepable kind.",
];

export const BODY_MOVES = [
  "Fist pump, once, like you mean it.",
  "Arms up, big stretch, slow exhale.",
  "Tap your chest twice and nod: noted.",
  "Shoulders back, chin up, one deep breath.",
  "A small victory lap around your chair.",
];

export function dateKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return dateKey(d);
}

/** Demo data so a first-time visitor (or a judge) sees a lived-in week. */
export function seedState(): TinyAnchorState {
  const seedDays = [13, 12, 10, 9, 7, 6, 4, 3, 1];
  const seedActions = [
    "Read one page of my paper book",
    "Say five new English words out loud",
    "Walk around my home for one minute",
    "Write three plain lines about today",
    "Follow my breath for one minute",
    "Practice calligraphy: one full line",
    "Do slow squats for one minute",
    "Write down the one small tool to test today",
    "Read one page of my paper book",
  ];
  const records = seedDays.map((n, i) => ({
    date: daysAgo(n),
    anchor: PRESET_ANCHORS[i % PRESET_ANCHORS.length].title,
    action: seedActions[i],
    type: (i === 4 ? "minimum" : "full") as "full" | "minimum",
    reflection:
      i === seedDays.length - 1
        ? {
            tried: "Read one page after dinner cleanup",
            stuck: "Phone kept calling; left it in the kitchen",
            feeling: "Quietly proud",
          }
        : null,
  }));
  return {
    anchors: [...PRESET_ANCHORS],
    selectedAnchorId: "dishes",
    category: "Learning",
    suggestionIndex: 0,
    action: CATEGORIES["Learning"][0].action,
    minimum: CATEGORIES["Learning"][0].minimum,
    records,
    planned: 12,
    timerSeconds: 60,
  };
}
