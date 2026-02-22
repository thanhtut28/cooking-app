interface RgbColor {
   r: number;
   g: number;
   b: number;
}

function clamp(value: number, min: number, max: number): number {
   return Math.max(min, Math.min(max, value));
}

function parseHexColor(input: string): RgbColor | null {
   const normalized = input.trim().replace("#", "");

   if (normalized.length !== 3 && normalized.length !== 6 && normalized.length !== 8) {
      return null;
   }

   const sixDigit =
      normalized.length === 3
         ? normalized
              .split("")
              .map(char => char + char)
              .join("")
         : normalized.slice(0, 6);

   if (!/^[0-9a-fA-F]{6}$/.test(sixDigit)) {
      return null;
   }

   return {
      r: Number.parseInt(sixDigit.slice(0, 2), 16),
      g: Number.parseInt(sixDigit.slice(2, 4), 16),
      b: Number.parseInt(sixDigit.slice(4, 6), 16),
   };
}

function toHexChannel(value: number): string {
   return clamp(Math.round(value), 0, 255).toString(16).padStart(2, "0");
}

function toHexColor(color: RgbColor): string {
   return `#${toHexChannel(color.r)}${toHexChannel(color.g)}${toHexChannel(color.b)}`;
}

function desaturate(color: RgbColor, amount: number): RgbColor {
   const mix = clamp(amount, 0, 1);
   const gray = (color.r + color.g + color.b) / 3;

   return {
      r: color.r + (gray - color.r) * mix,
      g: color.g + (gray - color.g) * mix,
      b: color.b + (gray - color.b) * mix,
   };
}

function darkenWithFloor(color: RgbColor, amount: number, floor: number): RgbColor {
   const factor = 1 - clamp(amount, 0, 0.9);
   return {
      r: Math.max(floor, color.r * factor),
      g: Math.max(floor, color.g * factor),
      b: Math.max(floor, color.b * factor),
   };
}

function luminance(color: RgbColor): number {
   return (0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b) / 255;
}

export function deriveDepthPitColors(ledgeColor: string): {
   pitFill: string;
   pitBorder: string;
} {
   const parsed = parseHexColor(ledgeColor);

   if (!parsed) {
      return {
         pitFill: "#32404d",
         pitBorder: "#1f2a35",
      };
   }

   const ledgeLuminance = luminance(parsed);
   const fillDarken =
      ledgeLuminance > 0.75
         ? 0.55
         : ledgeLuminance > 0.55
           ? 0.46
           : ledgeLuminance > 0.35
             ? 0.38
             : 0.3;
   const borderDarken =
      ledgeLuminance > 0.75
         ? 0.7
         : ledgeLuminance > 0.55
           ? 0.6
           : ledgeLuminance > 0.35
             ? 0.5
             : 0.4;

   const pitFill = darkenWithFloor(desaturate(parsed, 0.18), fillDarken, 20);
   const pitBorder = darkenWithFloor(desaturate(parsed, 0.22), borderDarken, 12);

   return {
      pitFill: toHexColor(pitFill),
      pitBorder: toHexColor(pitBorder),
   };
}
