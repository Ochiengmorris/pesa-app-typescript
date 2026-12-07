/**
 * Design tokens for the "neo-pop" look: flat bright colours, thick black
 * outlines and hard (un-blurred) offset shadows.
 *
 * The colour values mirror `tailwind.config.js`. Use the Tailwind class
 * (`bg-brand`, `text-ink`) where you can, and this file when a prop needs a
 * raw colour string (icon `color`, `placeholderTextColor`, tab bar styles…).
 */
export const colors = {
  brand: "#F26A0C",
  brandDark: "#D95A06",
  brandLight: "#FFE6D2",
  ink: "#0B0B0B",
  cream: "#FBF1A8",
  grape: "#B52DF5",
  mint: "#1FD6B8",
  sun: "#FFE81F",
  leaf: "#2FE060",
  sky: "#4BA3F5",
  rose: "#FF3B5C",
  white: "#FFFFFF",
  muted: "#6B6B6B",
} as const;

export const neo = {
  /** thickness of every outline */
  border: 2,
  /** how far the hard shadow is pushed down/right */
  offset: 4,
  /** default corner radius for cards */
  radius: 18,
} as const;

export type ColorName = keyof typeof colors;