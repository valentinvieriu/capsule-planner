/* eslint-disable no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, max-params, unicorn/no-null, unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/max-nested-calls, typescript/strict-boolean-expressions, typescript/switch-exhaustiveness-check, eslint/no-promise-executor-return -- The house style for small pure helpers: ternaries for choices, one declaration list for a module. */
// The controlled vocabulary of the wardrobe: categories with their
// Subcategories, colours, seasons, occasions, and the roles a piece plays in
// An outfit. Adapted from Sardrobe (MIT, https://github.com/omarkawach/sardrobe;
// See NOTICE), with a few menswear subcategories added (Chinos, Overshirt,
// Loafers, Derbies, Watch, Tie).

export const CATEGORIES = [
  {
    id: "tops",
    label: "Tops",
    subcategories: [
      "T-shirt",
      "Shirt",
      "Blouse",
      "Sweater",
      "Cardigan",
      "Hoodie",
      "Tank top",
      "Polo",
      "Overshirt",
    ],
  },
  {
    id: "bottoms",
    label: "Bottoms",
    subcategories: ["Jeans", "Trousers", "Chinos", "Shorts", "Leggings"],
  },
  { id: "outerwear", label: "Outerwear", subcategories: ["Jacket", "Coat", "Blazer", "Vest"] },
  {
    id: "shoes",
    label: "Shoes",
    subcategories: ["Sneakers", "Boots", "Loafers", "Derbies", "Heels", "Flats", "Sandals"],
  },
  {
    id: "bags",
    label: "Bags",
    subcategories: ["Tote", "Shoulder bag", "Crossbody", "Backpack", "Clutch"],
  },
  {
    id: "accessories",
    label: "Accessories",
    subcategories: ["Belt", "Hat", "Scarf", "Jewelry", "Sunglasses", "Watch", "Tie"],
  },
  { id: "dresses", label: "Dresses", subcategories: ["Casual", "Cocktail", "Maxi", "Mini"] },
  { id: "skirts", label: "Skirts", subcategories: ["Mini", "Midi", "Maxi", "Pencil", "A-line"] },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export const CATEGORY_IDS: readonly CategoryId[] = CATEGORIES.map((category) => category.id);

// A colour in words, with a swatch for when the piece has no photo.
export const COLOURS = [
  { id: "Black", swatch: "#1b1b1b" },
  { id: "White", swatch: "#f7f7f4" },
  { id: "Gray", swatch: "#8d8f93" },
  { id: "Beige", swatch: "#d9c8a9" },
  { id: "Brown", swatch: "#6b4a32" },
  { id: "Navy", swatch: "#1f2a44" },
  { id: "Blue", swatch: "#3d6fb6" },
  { id: "Green", swatch: "#4e6b45" },
  { id: "Yellow", swatch: "#e2c044" },
  { id: "Orange", swatch: "#d9773a" },
  { id: "Red", swatch: "#b23a3a" },
  { id: "Pink", swatch: "#e3a6b4" },
  { id: "Purple", swatch: "#6c4f8a" },
  { id: "Multicolor", swatch: "#b0a090" },
] as const;

export type Colour = (typeof COLOURS)[number]["id"];

export const SEASONS = ["Spring", "Summer", "Fall", "Winter"] as const;

export type Season = (typeof SEASONS)[number];

export const OCCASIONS = [
  "Casual",
  "Work",
  "Formal",
  "Date Night",
  "Athletic",
  "Loungewear",
  "Vacation",
  "Special Event",
] as const;

export type Occasion = (typeof OCCASIONS)[number];

// The roles a piece plays in an outfit, in the order an outfit is read. Every
// Role holds at most one piece, except accessories.
export const OUTFIT_ROLES = [
  "top",
  "bottom",
  "outerwear",
  "shoes",
  "bag",
  "belt",
  "accessories",
] as const;

export type OutfitRole = (typeof OUTFIT_ROLES)[number];

export const SINGLE_SLOT_ROLES: readonly OutfitRole[] = [
  "top",
  "bottom",
  "outerwear",
  "shoes",
  "bag",
  "belt",
];

export const ROLE_LABELS: Readonly<Record<OutfitRole, string>> = {
  top: "Top",
  bottom: "Bottom",
  outerwear: "Outerwear",
  shoes: "Shoes",
  bag: "Bag",
  belt: "Belt",
  accessories: "Accessories",
};

export const isCategory = (value: unknown): value is CategoryId =>
  typeof value === "string" && CATEGORY_IDS.some((id: CategoryId) => id === value);

export const categoryLabel = (id: CategoryId): string =>
  CATEGORIES.find((category) => category.id === id)?.label ?? id;

export const subcategoriesOf = (id: CategoryId): readonly string[] =>
  CATEGORIES.find((category) => category.id === id)?.subcategories ?? [];

export const isColour = (value: unknown): value is Colour =>
  typeof value === "string" && COLOURS.some((colour) => colour.id === value);

export const swatchOf = (colour: Colour | ""): string | undefined =>
  COLOURS.find((entry) => entry.id === colour)?.swatch;

export const isSeason = (value: unknown): value is Season =>
  typeof value === "string" && SEASONS.some((season: Season) => season === value);

export const isOccasion = (value: unknown): value is Occasion =>
  typeof value === "string" && OCCASIONS.some((occasion: Occasion) => occasion === value);

export const isOutfitRole = (value: unknown): value is OutfitRole =>
  typeof value === "string" && OUTFIT_ROLES.some((role: OutfitRole) => role === value);

// The role a piece plays by default: a dress or a skirt fills the bottom, and a
// Belt is its own role among the accessories.
export const roleForPiece = (category: CategoryId, subcategory: string): OutfitRole => {
  switch (category) {
    case "tops": {
      return "top";
    }
    case "bottoms":
    case "dresses":
    case "skirts": {
      return "bottom";
    }
    case "outerwear": {
      return "outerwear";
    }
    case "shoes": {
      return "shoes";
    }
    case "bags": {
      return "bag";
    }
    default: {
      return subcategory === "Belt" ? "belt" : "accessories";
    }
  }
};
