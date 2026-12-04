/* eslint-disable no-ternary, one-var, sort-vars, max-statements, no-magic-numbers, unicorn/no-null -- Small browser helpers. */
// Photo helpers for the wardrobe: resize before storing, read and write data
// URLs for the export, and guess a category from a file name.
import type { CategoryId } from "../core/taxonomy";

export const MAX_SIDE = 1024;

const loadImage = (blob: Blob): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob),
      image = new Image();
    image.addEventListener("load", () => {
      URL.revokeObjectURL(url);
      resolve(image);
    });
    image.addEventListener("error", () => {
      URL.revokeObjectURL(url);
      reject(new Error("not an image"));
    });
    image.src = url;
  });

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> =>
  new Promise((resolve) => {
    canvas.toBlob(resolve, type, quality);
  });

// Scales the longest side down to MAX_SIDE and stores WebP, or JPEG where the
// Browser cannot write WebP. Rejects when the file is not an image.
export const resizePhoto = async (file: Blob): Promise<Blob> => {
  const image = await loadImage(file),
    scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight, 1)),
    canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("no canvas");
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const webp = await toBlob(canvas, "image/webp", 0.85);
  if (webp?.type === "image/webp") {
    return webp;
  }
  const jpeg = await toBlob(canvas, "image/jpeg", 0.85);
  if (!jpeg) {
    throw new Error("no image");
  }
  return jpeg;
};

export const blobToDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      resolve(typeof reader.result === "string" ? reader.result : "");
    });
    reader.addEventListener("error", () => {
      reject(new Error("unreadable"));
    });
    reader.readAsDataURL(blob);
  });

export const dataUrlToBlob = (url: string): Blob | undefined => {
  const match = /^data:([^;,]*)(;base64)?,(.*)$/su.exec(url);
  if (!match) {
    return undefined;
  }
  const [, type = "", base64, data = ""] = match;
  try {
    const raw = base64 ? atob(data) : decodeURIComponent(data),
      bytes = Uint8Array.from(raw, (char) => char.codePointAt(0) ?? 0);
    return new Blob([bytes], { type: type || "application/octet-stream" });
  } catch {
    return undefined;
  }
};

// "navy-oxford_shirt.JPG" -> "Navy oxford shirt".
export const nameFromFileName = (fileName: string): string => {
  const words = fileName
      .replace(/\.[^.]*$/u, "")
      .replaceAll(/[-_]+/gu, " ")
      .replaceAll(/\s+/gu, " ")
      .trim(),
    text = words === "" ? "New piece" : words;
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const KEYWORDS: readonly (readonly [CategoryId, RegExp])[] = [
  ["dresses", /\b(dress|gown|jumpsuit|romper)\b/u],
  ["skirts", /\bskirts?\b/u],
  [
    "shoes",
    /\b(shoes?|sneakers?|trainers?|boots?|loafers?|derbies|derby|heels?|flats?|sandals?|oxfords?)\b/u,
  ],
  ["bags", /\b(bags?|tote|backpack|clutch|crossbody|purse|satchel)\b/u],
  ["outerwear", /\b(jacket|coat|blazer|vest|parka|bomber|trench|puffer|cardigan coat)\b/u],
  ["bottoms", /\b(jeans|trousers?|pants|chinos?|shorts|leggings|joggers?|slacks)\b/u],
  [
    "tops",
    /\b(t-?shirt|tee|shirt|blouse|sweater|jumper|cardigan|hoodie|tank|polo|top|overshirt|sweatshirt)\b/u,
  ],
  [
    "accessories",
    /\b(belt|hat|cap|scarf|jewel(?:l)?ery|sunglasses|watch|tie|bracelet|necklace|ring|gloves?)\b/u,
  ],
];

// A small keyword guess; the person checks it. Tops is the fallback.
export const inferCategoryFromText = (text: string): CategoryId => {
  const lower = text.toLowerCase().replaceAll(/[-_]+/gu, " ");
  for (const [category, pattern] of KEYWORDS) {
    if (pattern.test(lower)) {
      return category;
    }
  }
  return "tops";
};
