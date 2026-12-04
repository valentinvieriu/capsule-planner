/* eslint-disable max-lines, no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, max-params, unicorn/no-null, unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/max-nested-calls, typescript/strict-boolean-expressions, typescript/switch-exhaustiveness-check, eslint/no-promise-executor-return -- The house style for small pure helpers: ternaries for choices, one declaration list for a module. The file is long because it is data. */
// The example behind Start demo, and the one the guide teaches from
// (docs/learn/the-everyday-capsule.md): an invented "Everyday capsule" for
// Spring 2027, with 13 owned pieces, one to get, and five outfits. Two more
// Pieces sit in the wardrobe outside the capsule.
//
// The example is not finished, on purpose. The Burgundy shirt is in no outfit
// And the Brown loafers are still to get, so the board has two gaps to show and
// The guide has two open questions to work through.

import { type Board, createBoard, type Piece } from "./model";
import type { CategoryId, Colour, Occasion, Season } from "./taxonomy";

export const EXAMPLE_CAPSULE_ID = "everyday";

const PHOTO_PREFIX = "example:";

interface Seed {
  readonly id: string;
  readonly name: string;
  readonly category: CategoryId;
  readonly subcategory: string;
  readonly colour: Colour;
  readonly swatch?: string;
  readonly seasons?: readonly Season[];
  readonly occasions: readonly Occasion[];
  // The cloth and the cut, as the guide describes the piece.
  readonly description: string;
  readonly status?: "wishlist";
}

const SPRING_FALL: readonly Season[] = ["Spring", "Fall"],
  YEAR: readonly Season[] = ["Spring", "Summer", "Fall", "Winter"],
  SEEDS: readonly Seed[] = [
    {
      id: "grey-trousers",
      name: "Grey trousers",
      category: "bottoms",
      subcategory: "Trousers",
      colour: "Gray",
      seasons: YEAR,
      occasions: ["Work", "Casual"],
      description: "Mid-grey wool flannel, pleated, with a pressed crease.",
    },
    {
      id: "black-trousers",
      name: "Black trousers",
      category: "bottoms",
      subcategory: "Trousers",
      colour: "Black",
      seasons: YEAR,
      occasions: ["Work", "Formal", "Date Night"],
      description: "Black wool, pleated, with a pressed crease.",
    },
    {
      id: "beige-chinos",
      name: "Beige chinos",
      category: "bottoms",
      subcategory: "Chinos",
      colour: "Beige",
      seasons: ["Spring", "Summer", "Fall"],
      occasions: ["Casual", "Work"],
      description: "Cotton twill, straight leg.",
    },
    {
      id: "navy-oxford",
      name: "Navy oxford shirt",
      category: "tops",
      subcategory: "Shirt",
      colour: "Navy",
      seasons: SPRING_FALL,
      occasions: ["Work", "Casual"],
      description: "Oxford cloth, button-down collar.",
    },
    {
      id: "black-shirt",
      name: "Black shirt",
      category: "tops",
      subcategory: "Shirt",
      colour: "Black",
      seasons: YEAR,
      occasions: ["Date Night", "Formal"],
      description: "Matte cotton poplin, plain collar.",
    },
    {
      id: "burgundy-shirt",
      name: "Burgundy shirt",
      category: "tops",
      subcategory: "Shirt",
      colour: "Red",
      swatch: "#6d1f2c",
      seasons: ["Fall", "Winter"],
      occasions: ["Work", "Date Night"],
      description: "Brushed cotton, chest pocket. The one accent.",
    },
    {
      id: "beige-camp-shirt",
      name: "Beige camp-collar shirt",
      category: "tops",
      subcategory: "Shirt",
      colour: "Beige",
      seasons: ["Spring", "Summer"],
      occasions: ["Casual", "Vacation"],
      description: "Linen, short sleeves, open collar, straight hem.",
    },
    {
      id: "grey-tshirt",
      name: "Grey T-shirt",
      category: "tops",
      subcategory: "T-shirt",
      colour: "Gray",
      seasons: ["Spring", "Summer"],
      occasions: ["Casual"],
      description: "Grey marl cotton jersey, crew neck.",
    },
    {
      id: "white-shirt",
      name: "White shirt",
      category: "tops",
      subcategory: "Shirt",
      colour: "White",
      seasons: YEAR,
      occasions: ["Work", "Formal"],
      description: "Cotton poplin, plain collar.",
    },
    {
      id: "navy-bomber",
      name: "Navy bomber jacket",
      category: "outerwear",
      subcategory: "Jacket",
      colour: "Navy",
      seasons: SPRING_FALL,
      occasions: ["Casual"],
      description: "Plain navy cloth, zip front, ribbed collar and hem.",
    },
    {
      id: "white-sneakers",
      name: "White sneakers",
      category: "shoes",
      subcategory: "Sneakers",
      colour: "White",
      seasons: ["Spring", "Summer", "Fall"],
      occasions: ["Casual", "Work"],
      description: "Plain white leather, low profile.",
    },
    {
      id: "black-loafers",
      name: "Black loafers",
      category: "shoes",
      subcategory: "Loafers",
      colour: "Black",
      seasons: YEAR,
      occasions: ["Work", "Formal", "Date Night"],
      description: "Polished leather penny loafers.",
    },
    {
      id: "black-watch",
      name: "Black leather watch",
      category: "accessories",
      subcategory: "Watch",
      colour: "Black",
      seasons: YEAR,
      occasions: ["Work", "Casual", "Formal"],
      description: "Steel case, white dial, black leather strap.",
    },
    {
      id: "light-jeans",
      name: "Light jeans",
      category: "bottoms",
      subcategory: "Jeans",
      colour: "Blue",
      seasons: ["Spring", "Summer"],
      occasions: ["Casual"],
      description: "Washed denim, straight leg.",
    },
    {
      id: "grey-coat",
      name: "Grey wool coat",
      category: "outerwear",
      subcategory: "Coat",
      colour: "Gray",
      seasons: ["Fall", "Winter"],
      occasions: ["Work", "Formal"],
      description: "Charcoal wool, single-breasted, knee length.",
    },
    {
      id: "brown-loafers",
      name: "Brown loafers",
      category: "shoes",
      subcategory: "Loafers",
      colour: "Brown",
      seasons: SPRING_FALL,
      occasions: ["Work", "Casual"],
      description: "Dark brown leather penny loafers.",
      status: "wishlist",
    },
  ],
  // Light jeans and the grey coat stay outside the capsule.
  OUTSIDE = new Set(["light-jeans", "grey-coat"]),
  // What the capsule is for, as the capsule's notes.
  CAPSULE_BRIEF =
    "For a week of office days and a weekend, with one evening out. Smart casual at work, and no suit. Mild, changeable spring weather. Navy, grey, black, white and beige, with burgundy as the one accent.",
  PHOTO_IDS = new Map(SEEDS.map(({ id }) => [`${PHOTO_PREFIX}${id}`, id]));

interface OutfitSeed {
  readonly id: string;
  readonly name: string;
  // The outfit with the names taken out.
  readonly stylingFormula: string;
  // Why it works.
  readonly description: string;
  readonly occasions: readonly Occasion[];
  readonly slots: Board["outfits"][number]["slots"];
}

// Five outfits, at least one for each occasion in the brief. The Burgundy
// Shirt is in none of them.
const OUTFITS: readonly OutfitSeed[] = [
  {
    id: "office-day",
    name: "Office day",
    stylingFormula: "shirt + tailored trouser + clean sneaker",
    description: "A smart shirt and trouser, with a plain sneaker to bring them down a step.",
    occasions: ["Work"],
    slots: [
      { role: "top", pieceId: "navy-oxford" },
      { role: "bottom", pieceId: "grey-trousers" },
      { role: "shoes", pieceId: "white-sneakers" },
    ],
  },
  {
    id: "meeting-day",
    name: "Meeting day",
    stylingFormula: "white shirt + grey trouser + dark loafer",
    description: "The smartest outfit in the capsule: plain, smooth cloth and polished leather.",
    occasions: ["Work", "Formal"],
    slots: [
      { role: "top", pieceId: "white-shirt" },
      { role: "bottom", pieceId: "grey-trousers" },
      { role: "shoes", pieceId: "black-loafers" },
      { role: "accessories", pieceId: "black-watch" },
    ],
  },
  {
    id: "weekend",
    name: "Weekend",
    stylingFormula: "camp collar + chino + sneaker",
    description: "Two beiges, close but not matched, with white shoes to lift them.",
    occasions: ["Casual"],
    slots: [
      { role: "top", pieceId: "beige-camp-shirt" },
      { role: "bottom", pieceId: "beige-chinos" },
      { role: "shoes", pieceId: "white-sneakers" },
    ],
  },
  {
    id: "cool-day",
    name: "Cool day",
    stylingFormula: "T-shirt + chino + sneaker + jacket",
    description: "The Weekend's bottom half with a warmer top half: the jacket does the work.",
    occasions: ["Casual"],
    slots: [
      { role: "top", pieceId: "grey-tshirt" },
      { role: "bottom", pieceId: "beige-chinos" },
      { role: "outerwear", pieceId: "navy-bomber" },
      { role: "shoes", pieceId: "white-sneakers" },
    ],
  },
  {
    id: "evening",
    name: "Evening",
    stylingFormula: "all black, one texture apart",
    description: "One colour from collar to shoe: matte cotton and wool against polished leather.",
    occasions: ["Date Night"],
    slots: [
      { role: "top", pieceId: "black-shirt" },
      { role: "bottom", pieceId: "black-trousers" },
      { role: "shoes", pieceId: "black-loafers" },
      { role: "accessories", pieceId: "black-watch" },
    ],
  },
];

export const examplePhotoPieceId = (photoId: string): string | undefined => PHOTO_IDS.get(photoId);

export const createExampleBoard = (): Board => {
  const pieces: Record<string, Piece> = {};
  for (const seed of SEEDS) {
    pieces[seed.id] = {
      id: seed.id,
      name: seed.name,
      category: seed.category,
      subcategory: seed.subcategory,
      colour: seed.colour,
      ...(seed.swatch ? { swatch: seed.swatch } : {}),
      seasons: seed.seasons ?? [],
      occasions: seed.occasions,
      status: seed.status ?? "owned",
      description: seed.description,
      notes: "",
      photoId: `${PHOTO_PREFIX}${seed.id}`,
    };
  }
  return {
    ...createBoard(),
    pieces,
    pieceOrder: SEEDS.map((seed) => seed.id),
    capsules: [
      {
        id: EXAMPLE_CAPSULE_ID,
        name: "Everyday capsule",
        season: "Spring 2027",
        notes: CAPSULE_BRIEF,
        pieceIds: SEEDS.filter((seed) => !OUTSIDE.has(seed.id)).map((seed) => seed.id),
      },
    ],
    outfits: OUTFITS.map((seed) => ({
      id: seed.id,
      name: seed.name,
      slots: seed.slots,
      stylingFormula: seed.stylingFormula,
      description: seed.description,
      occasions: seed.occasions,
      capsuleId: EXAMPLE_CAPSULE_ID,
      seasons: [],
      source: "",
      status: "ready" as const,
      notes: "",
    })),
  };
};
