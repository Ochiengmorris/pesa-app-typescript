/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // ───────── New "neo-pop" palette (keep in sync with constants/theme.ts)
        brand: {
          DEFAULT: "#F26A0C", // the big orange
          dark: "#D95A06",
          light: "#FFE6D2",
        },
        ink: "#0B0B0B", // borders, hard shadows, text
        cream: "#FBF1A8", // soft yellow header wash (Goals screen)
        grape: "#B52DF5", // purple tile
        mint: "#1FD6B8", // teal tile
        sun: "#FFE81F", // yellow tile
        leaf: "#2FE060", // green tile / positive amounts
        sky: "#4BA3F5", // blue tile
        rose: "#FF3B5C", // red tile / negative amounts
        canvas: "#FFFFFF",

        // ───────── Legacy palette – delete once the last step is done.
        primary: "#d9d9d9",
        secondary: {
          DEFAULT: "#66488d",
          100: "#e7daf6",
          200: "#ece6d9",
        },
        black: {
          DEFAULT: "#000",
          200: "#232533",
        },
        accent: {
          100: "#ffa729",
        },
        blurred: {
          DEFAULT: "#f8f5ee",
        },
      },
      fontFamily: {
        pthin: ["Poppins-Thin", "sans-serif"],
        pextralight: ["Poppins-ExtraLight", "sans-serif"],
        plight: ["Poppins-Light", "sans-serif"],
        pregular: ["Poppins-Regular", "sans-serif"],
        pmedium: ["Poppins-Medium", "sans-serif"],
        psemibold: ["Poppins-SemiBold", "sans-serif"],
        pbold: ["Poppins-Bold", "sans-serif"],
        pextrabold: ["Poppins-ExtraBold", "sans-serif"],
        pblack: ["Poppins-Black", "sans-serif"],
      },
    },
  },
  plugins: [],
};