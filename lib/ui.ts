import type { CSSProperties } from "react";

/** Soft colored background with matching text, used for icon tiles and badges. */
export const tint = (color: string): CSSProperties => ({
  background: `color-mix(in srgb, ${color} 16%, transparent)`,
  color,
});
