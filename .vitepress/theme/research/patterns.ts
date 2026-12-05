/**
 * The screen patterns used to compare wardrobe apps, in the order a person meets them:
 * from the first run to the stats at the end. Each maps to a part of the Capsule Canvas.
 */
export const patternIds = [
  "start",
  "profile",
  "capture",
  "closet",
  "capsule",
  "outfit",
  "suggest",
  "plan",
  "pack",
  "insights",
] as const;

export type PatternId = (typeof patternIds)[number];

export interface Pattern {
  readonly id: PatternId;
  /** Short column label for the matrix. */
  readonly short: string;
  readonly title: string;
  /** The question a screen of this kind answers for the person. */
  readonly question: string;
  /** Where it lives, or would live, in the Capsule Canvas. */
  readonly canvas: string;
}

export const patterns: readonly Pattern[] = [
  {
    id: "start",
    short: "Start",
    title: "First run",
    question: "What do I see before I own anything in the app?",
    canvas: "The Everyday capsule example",
  },
  {
    id: "profile",
    short: "You",
    title: "Your colours and shape",
    question: "Which colours and cuts suit me, and how does the app find out?",
    canvas: "Learn: Colours That Suit You, Fit and Fabric",
  },
  {
    id: "capture",
    short: "Add",
    title: "Adding a piece",
    question: "How does a garment get in, and what must I fill in?",
    canvas: "Wardrobe: the piece form",
  },
  {
    id: "closet",
    short: "Closet",
    title: "The wardrobe view",
    question: "How do I find a piece once there are a hundred?",
    canvas: "Wardrobe",
  },
  {
    id: "capsule",
    short: "Capsule",
    title: "Building a capsule",
    question: "How do I choose a subset, and what does the app count?",
    canvas: "Capsules",
  },
  {
    id: "outfit",
    short: "Outfit",
    title: "Composing an outfit",
    question: "How do pieces become a look, and how is it shown?",
    canvas: "Outfits: roles",
  },
  {
    id: "suggest",
    short: "Suggest",
    title: "Suggestions and AI stylists",
    question: "Who proposes the look, and can I see why?",
    canvas: "Challenge the capsule, Suggest pieces",
  },
  {
    id: "plan",
    short: "Plan",
    title: "Planning and wear logs",
    question: "What will I wear on which day, and what did I wear?",
    canvas: "Plan (next iteration)",
  },
  {
    id: "pack",
    short: "Pack",
    title: "Packing for a trip",
    question: "Which pieces go in the bag for these looks?",
    canvas: "Plan (next iteration)",
  },
  {
    id: "insights",
    short: "Stats",
    title: "Stats and insights",
    question: "What does the app tell me about my wardrobe?",
    canvas: "Counts and gaps",
  },
];

export const patternById = new Map<PatternId, Pattern>(patterns.map((p) => [p.id, p]));
