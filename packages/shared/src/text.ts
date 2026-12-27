import { z } from "zod";

/** Browsers send line breaks as two characters, which would count twice in the limits. */
const withPlainLineBreaks = (value: string) => value.replace(/\r\n/g, "\n");

const limitedText = (max: number) =>
  z.string().overwrite(withPlainLineBreaks).trim().max(max, `Použijte nejvýš ${max} znaků`);

export const requiredText = (max: number, missing: string) => limitedText(max).min(1, missing);

/** An empty form field means "not given" and is stored as null. */
export const emptyToNull = (value: string) => value || null;

export const optionalText = (max: number) =>
  limitedText(max).transform(emptyToNull).nullable().default(null);

export const withoutSpaces = (value: string) => value.replace(/\s/g, "");
