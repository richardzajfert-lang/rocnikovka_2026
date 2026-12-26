import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const srcDir = fileURLToPath(new URL("..", import.meta.url));
const css = readFileSync(join(srcDir, "app/globals.css"), "utf8");

function color(token: string): string {
  const value = css.match(new RegExp(`--color-${token}: (#[0-9a-f]{6});`))?.[1];
  if (!value) throw new Error(`Missing color token: ${token}`);
  return value;
}

/** Relative luminance as defined by WCAG 2. */
function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [dark = 0, light = 0] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

describe("design tokens", () => {
  // Disabled controls are exempt from the WCAG contrast requirement.
  it.each([
    ["ink", "paper"],
    ["ink-2", "surface"],
    ["muted", "paper"],
    ["muted", "surface"],
    ["on-dark-muted", "ink"],
    ["photo-caption", "photo-5"],
  ])("%s on %s meets WCAG AA", (text, background) => {
    expect(contrast(color(text), color(background))).toBeGreaterThanOrEqual(4.5);
  });

  it("are the only place with raw color values", () => {
    const offenders = readdirSync(srcDir, { recursive: true, encoding: "utf8" })
      .filter((file) => /\.(tsx?|css)$/.test(file) && !/\.test\.tsx?$/.test(file))
      .filter((file) => !file.endsWith("globals.css"))
      .filter((file) =>
        /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/i.test(
          readFileSync(join(srcDir, file), "utf8"),
        ),
      );
    expect(offenders).toEqual([]);
  });
});
