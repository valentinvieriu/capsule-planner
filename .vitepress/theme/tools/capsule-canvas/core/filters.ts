/* eslint-disable no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, max-params, unicorn/no-null, unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/max-nested-calls, typescript/strict-boolean-expressions, typescript/switch-exhaustiveness-check, eslint/no-promise-executor-return -- The house style for small pure helpers: ternaries for choices, one declaration list for a module. */
// The wardrobe library: search, filter, and group pieces, after Sardrobe.
// Within one facet the chosen values are alternatives (Navy or Black); across
// Facets they all apply.

import type { Piece, PieceStatus } from "./model";
import { CATEGORIES, categoryLabel } from "./taxonomy";

export type FacetKey = "category" | "subcategory" | "colour" | "season" | "occasion" | "status";

export const FACET_KEYS: readonly FacetKey[] = [
  "category",
  "subcategory",
  "colour",
  "season",
  "occasion",
  "status",
];

export const FACET_LABELS: Record<FacetKey, string> = {
  category: "Category",
  subcategory: "Type",
  colour: "Colour",
  season: "Season",
  occasion: "Occasion",
  status: "Status",
};

export type Filters = Readonly<Record<FacetKey, readonly string[]>>;

export const emptyFilters = (): Filters => ({
  category: [],
  subcategory: [],
  colour: [],
  season: [],
  occasion: [],
  status: [],
});

export const UNSPECIFIED = "Unspecified";

const STATUS_LABELS: Readonly<Record<PieceStatus, string>> = {
  owned: "Owned",
  wishlist: "Wishlist",
  retired: "Retired",
};

// The labels a piece has for a facet; none when the person left it empty.
export const facetValues = (piece: Piece, facet: FacetKey): readonly string[] => {
  switch (facet) {
    case "category": {
      return [categoryLabel(piece.category)];
    }
    case "subcategory": {
      return piece.subcategory ? [piece.subcategory] : [];
    }
    case "colour": {
      return piece.colour ? [piece.colour] : [];
    }
    case "season": {
      return piece.seasons;
    }
    case "occasion": {
      return piece.occasions;
    }
    case "status": {
      return [STATUS_LABELS[piece.status]];
    }
  }
};

// The values the pieces have for a facet, with counts, most used first
// (categories in their own order).
export const facetOptions = (
  pieces: readonly Piece[],
  facet: FacetKey,
): readonly { value: string; count: number }[] => {
  const counts = new Map<string, number>();
  for (const piece of pieces) {
    for (const value of facetValues(piece, facet)) {
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
  }
  const options = [...counts].map(([value, count]) => ({ value, count }));
  if (facet === "category") {
    const order = CATEGORIES.map((category) => category.label as string);
    return options.toSorted(
      (first, second) => order.indexOf(first.value) - order.indexOf(second.value),
    );
  }
  return options.toSorted(
    (first, second) => second.count - first.count || first.value.localeCompare(second.value),
  );
};

export const matchesFilters = (piece: Piece, filters: Filters): boolean =>
  FACET_KEYS.every((facet: FacetKey) => {
    const wanted = filters[facet];
    return wanted.length === 0 || facetValues(piece, facet).some((value) => wanted.includes(value));
  });

// Every word of the query must be somewhere in the piece's words.
export const matchesSearch = (piece: Piece, query: string): boolean => {
  const words = query.toLowerCase().split(/\s+/u).filter(Boolean),
    haystack = [
      piece.name,
      categoryLabel(piece.category),
      piece.subcategory,
      piece.colour,
      piece.description,
      piece.notes,
      ...piece.seasons,
      ...piece.occasions,
    ]
      .join(" ")
      .toLowerCase();
  return words.every((word: string) => haystack.includes(word));
};

// Groups for a facet. Categories follow their own order, the others the count;
// Pieces with no value come last as "Unspecified". A piece with several values
// (seasons, occasions) is in each of their groups.
export const groupPieces = (
  pieces: readonly Piece[],
  facet: FacetKey,
): readonly { label: string; pieces: readonly Piece[] }[] => {
  const groups = new Map<string, Piece[]>(),
    none: Piece[] = [];
  for (const piece of pieces) {
    const values = facetValues(piece, facet);
    if (values.length === 0) {
      none.push(piece);
    }
    for (const value of values) {
      groups.set(value, [...(groups.get(value) ?? []), piece]);
    }
  }
  const sorted = facetOptions(pieces, facet).map((option) => ({
    label: option.value,
    pieces: groups.get(option.value) ?? [],
  }));
  return none.length > 0 ? [...sorted, { label: UNSPECIFIED, pieces: none }] : sorted;
};
