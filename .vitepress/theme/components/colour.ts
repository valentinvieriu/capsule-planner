/* eslint-disable no-magic-numbers, id-length -- Colour-science constants from the sRGB and CIE L*a*b* definitions. */
/**
 * Lightness and chroma of a swatch, for the guide's colour figures.
 * sRGB hex -> CIE L*a*b* (D65). Lightness runs 0 (black) to 100 (white);
 * chroma is how far the colour is from a grey of the same lightness.
 */

export interface Lab {
  readonly lightness: number;
  readonly a: number;
  readonly b: number;
}

const linear = (channel: number): number => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  },
  pivot = (value: number): number =>
    value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116;

/** Parse `#rrggbb`; anything else is treated as mid grey. */
export const toLab = (hex: string): Lab => {
  const match = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/iu.exec(hex.trim()),
    [red, green, blue] = match
      ? [match[1], match[2], match[3]].map((part) => linear(Number.parseInt(part ?? "80", 16)))
      : [0.5, 0.5, 0.5],
    r = red ?? 0.5,
    g = green ?? 0.5,
    bl = blue ?? 0.5,
    x = pivot((0.4124 * r + 0.3576 * g + 0.1805 * bl) / 0.95047),
    y = pivot(0.2126 * r + 0.7152 * g + 0.0722 * bl),
    z = pivot((0.0193 * r + 0.1192 * g + 0.9505 * bl) / 1.08883);
  return { lightness: 116 * y - 16, a: 500 * (x - y), b: 200 * (y - z) };
};

export const lightnessOf = (hex: string): number => Math.round(toLab(hex).lightness);

export const chromaOf = (hex: string): number => {
  const { a, b } = toLab(hex);
  return Math.round(Math.hypot(a, b));
};

/** How far apart two swatches are in lightness, 0 to 100. */
export const contrastOf = (first: string, second: string): number =>
  Math.abs(lightnessOf(first) - lightnessOf(second));

/** The guide's words for a lightness gap. Bands are a rule of thumb, not a measure of taste. */
export const contrastWord = (gap: number): "Tonal" | "Medium" | "High" => {
  if (gap < 20) {
    return "Tonal";
  }
  return gap < 50 ? "Medium" : "High";
};
