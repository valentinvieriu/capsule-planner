/* eslint-disable no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, max-params, unicorn/no-null, unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/max-nested-calls, typescript/strict-boolean-expressions, typescript/switch-exhaustiveness-check, eslint/no-promise-executor-return -- The house style for small pure helpers: ternaries for choices, one declaration list for a module. */
// The example behind Start demo: an invented "Everyday capsule" for Spring
// 2027, with 13 owned pieces, one to get, and three outfits. Two more
// Pieces sit in the wardrobe outside the capsule.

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
    },
    {
      id: "black-trousers",
      name: "Black trousers",
      category: "bottoms",
      subcategory: "Trousers",
      colour: "Black",
      seasons: YEAR,
      occasions: ["Work", "Formal", "Date Night"],
    },
    {
      id: "beige-chinos",
      name: "Beige chinos",
      category: "bottoms",
      subcategory: "Chinos",
      colour: "Beige",
      seasons: ["Spring", "Summer", "Fall"],
      occasions: ["Casual", "Work"],
    },
    {
      id: "navy-oxford",
      name: "Navy oxford shirt",
      category: "tops",
      subcategory: "Shirt",
      colour: "Navy",
      seasons: SPRING_FALL,
      occasions: ["Work", "Casual"],
    },
    {
      id: "black-shirt",
      name: "Black shirt",
      category: "tops",
      subcategory: "Shirt",
      colour: "Black",
      seasons: YEAR,
      occasions: ["Date Night", "Formal"],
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
    },
    {
      id: "beige-camp-shirt",
      name: "Beige camp-collar shirt",
      category: "tops",
      subcategory: "Shirt",
      colour: "Beige",
      seasons: ["Spring", "Summer"],
      occasions: ["Casual", "Vacation"],
    },
    {
      id: "grey-tshirt",
      name: "Grey T-shirt",
      category: "tops",
      subcategory: "T-shirt",
      colour: "Gray",
      seasons: ["Spring", "Summer"],
      occasions: ["Casual"],
    },
    {
      id: "white-shirt",
      name: "White shirt",
      category: "tops",
      subcategory: "Shirt",
      colour: "White",
      seasons: YEAR,
      occasions: ["Work", "Formal"],
    },
    {
      id: "navy-bomber",
      name: "Navy bomber jacket",
      category: "outerwear",
      subcategory: "Jacket",
      colour: "Navy",
      seasons: SPRING_FALL,
      occasions: ["Casual"],
    },
    {
      id: "white-sneakers",
      name: "White sneakers",
      category: "shoes",
      subcategory: "Sneakers",
      colour: "White",
      seasons: ["Spring", "Summer", "Fall"],
      occasions: ["Casual", "Work"],
    },
    {
      id: "black-loafers",
      name: "Black loafers",
      category: "shoes",
      subcategory: "Loafers",
      colour: "Black",
      seasons: YEAR,
      occasions: ["Work", "Formal", "Date Night"],
    },
    {
      id: "black-watch",
      name: "Black leather watch",
      category: "accessories",
      subcategory: "Watch",
      colour: "Black",
      seasons: YEAR,
      occasions: ["Work", "Casual", "Formal"],
    },
    {
      id: "light-jeans",
      name: "Light jeans",
      category: "bottoms",
      subcategory: "Jeans",
      colour: "Blue",
      seasons: ["Spring", "Summer"],
      occasions: ["Casual"],
    },
    {
      id: "grey-coat",
      name: "Grey wool coat",
      category: "outerwear",
      subcategory: "Coat",
      colour: "Gray",
      seasons: ["Fall", "Winter"],
      occasions: ["Work", "Formal"],
    },
    {
      id: "brown-loafers",
      name: "Brown loafers",
      category: "shoes",
      subcategory: "Loafers",
      colour: "Brown",
      seasons: SPRING_FALL,
      occasions: ["Work", "Casual"],
      status: "wishlist",
    },
  ],
  // Light jeans and the grey coat stay outside the capsule.
  OUTSIDE = new Set(["light-jeans", "grey-coat"]),
  PHOTO_IDS = new Map(SEEDS.map(({ id }) => [`${PHOTO_PREFIX}${id}`, id]));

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
      description: "",
      notes: "",
      photoId: `${PHOTO_PREFIX}${seed.id}`,
    };
  }
  const outfit = (
    id: string,
    name: string,
    stylingFormula: string,
    occasions: readonly Occasion[],
    slots: Board["outfits"][number]["slots"],
  ): Board["outfits"][number] => ({
    id,
    name,
    capsuleId: EXAMPLE_CAPSULE_ID,
    slots,
    stylingFormula,
    description: "",
    occasions,
    seasons: [],
    source: "",
    status: "ready",
    notes: "",
  });
  return {
    ...createBoard(),
    pieces,
    pieceOrder: SEEDS.map((seed) => seed.id),
    capsules: [
      {
        id: EXAMPLE_CAPSULE_ID,
        name: "Everyday capsule",
        season: "Spring 2027",
        notes: "",
        pieceIds: SEEDS.filter((seed) => !OUTSIDE.has(seed.id)).map((seed) => seed.id),
      },
    ],
    outfits: [
      outfit(
        "office-day",
        "Office day",
        "shirt + tailored trouser + clean sneaker",
        ["Work"],
        [
          { role: "top", pieceId: "navy-oxford" },
          { role: "bottom", pieceId: "grey-trousers" },
          { role: "shoes", pieceId: "white-sneakers" },
        ],
      ),
      outfit(
        "evening",
        "Evening",
        "all black, one texture apart",
        ["Date Night"],
        [
          { role: "top", pieceId: "black-shirt" },
          { role: "bottom", pieceId: "black-trousers" },
          { role: "shoes", pieceId: "black-loafers" },
          { role: "accessories", pieceId: "black-watch" },
        ],
      ),
      outfit(
        "weekend",
        "Weekend",
        "camp collar + chino + sneaker",
        ["Casual"],
        [
          { role: "top", pieceId: "beige-camp-shirt" },
          { role: "bottom", pieceId: "beige-chinos" },
          { role: "shoes", pieceId: "white-sneakers" },
        ],
      ),
    ],
  };
};
