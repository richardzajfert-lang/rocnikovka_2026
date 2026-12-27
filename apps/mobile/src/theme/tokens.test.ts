import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { colors, photoCaptionColor, photoColors, radii, spacing, typeScale } from "./tokens";

const srcDir = fileURLToPath(new URL("..", import.meta.url));
const css = readFileSync(join(srcDir, "../../web/src/app/globals.css"), "utf8");

function token(name: string): string {
  const value = css.match(new RegExp(`--${name}: ([^;]+);`))?.[1];
  if (!value) throw new Error(`Missing web token: ${name}`);
  return value;
}

/** Pixels of a web token on a 390 px wide screen, which is the lower end of `clamp`. */
function pixels(name: string): number {
  const value = token(name).replace(/^clamp\(([^,]+),.*$/, "$1");
  return parseFloat(value) * (value.endsWith("rem") ? 16 : 1);
}

describe("design tokens", () => {
  it.each(Object.entries(colors))("color %s is the same as on the web", (name, value) => {
    expect(value).toBe(token(`color-${name}`));
  });

  it("photo placeholders are the same as on the web", () => {
    expect(photoColors).toEqual([1, 2, 3, 4, 5].map((n) => token(`color-photo-${n}`)));
    expect(photoCaptionColor).toBe(token("color-photo-caption"));
  });

  it.each(Object.entries(radii))("radius %s is the same as on the web", (name, value) => {
    expect(value).toBe(pixels(`radius-${name}`));
  });

  it.each(Object.entries(spacing))("spacing %s is the same as on the web", (name, value) => {
    expect(value).toBe(pixels(`spacing-${name}`));
  });

  it.each(Object.entries(typeScale))("text %s is the same as on the web", (name, style) => {
    expect(style.size).toBe(pixels(`text-${name}`));
    expect(style.lineHeight).toBe(Number(token(`text-${name}--line-height`)));
    if ("letterSpacing" in style) {
      expect(`${style.letterSpacing}em`).toBe(token(`text-${name}--letter-spacing`));
    }
  });

  it("are the only place with raw color values", () => {
    const offenders = readdirSync(srcDir, { recursive: true, encoding: "utf8" })
      .filter((file) => /\.tsx?$/.test(file) && !/tokens(\.test)?\.ts$/.test(file))
      .filter((file) =>
        /["'`]#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\(/i.test(readFileSync(join(srcDir, file), "utf8")),
      );
    expect(offenders).toEqual([]);
  });
});
