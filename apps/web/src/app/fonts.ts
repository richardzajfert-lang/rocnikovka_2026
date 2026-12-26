import { Playfair_Display, Source_Sans_3 } from "next/font/google";

// Both are variable fonts. `latin-ext` is required for Czech characters.

/** Headings and the logo. */
const playfair = Playfair_Display({
  subsets: ["latin", "latin-ext"],
  variable: "--font-playfair",
});

/** Body text, labels and buttons. */
const sourceSans = Source_Sans_3({
  subsets: ["latin", "latin-ext"],
  variable: "--font-source-sans",
});

export const fontVariables = [playfair, sourceSans].map((font) => font.variable).join(" ");
