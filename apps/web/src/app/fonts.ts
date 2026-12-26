import { Bodoni_Moda, Playfair_Display, Source_Sans_3 } from "next/font/google";

// All three are variable fonts. `latin-ext` is required for Czech characters.

/** Headings. */
const playfair = Playfair_Display({
  subsets: ["latin", "latin-ext"],
  variable: "--font-playfair",
});

/** Body text, labels and buttons. */
const sourceSans = Source_Sans_3({
  subsets: ["latin", "latin-ext"],
  variable: "--font-source-sans",
});

/** Logo only. */
const bodoni = Bodoni_Moda({
  subsets: ["latin", "latin-ext"],
  variable: "--font-bodoni",
});

export const fontVariables = [playfair, sourceSans, bodoni].map((font) => font.variable).join(" ");
