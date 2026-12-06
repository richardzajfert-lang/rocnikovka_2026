import { describe, expect, it } from "vitest";
import { sellerApplicationSchema, sellerSlugSchema } from "./seller";
import { buildMediaPath, isAllowedImageType } from "./media";

describe("sellerSlugSchema", () => {
  it("accepts lowercase slugs with single hyphens", () => {
    expect(sellerSlugSchema.safeParse("moje-dilna-1").success).toBe(true);
  });

  it.each(["ab", "Upper-Case", "double--hyphen", "-leading", "trailing-", "has space"])(
    "rejects %s",
    (value) => {
      expect(sellerSlugSchema.safeParse(value).success).toBe(false);
    },
  );
});

describe("sellerApplicationSchema", () => {
  it("accepts a minimal application and trims the name", () => {
    const result = sellerApplicationSchema.parse({ slug: "moje-dilna", name: "  Moje dílna  " });
    expect(result.name).toBe("Moje dílna");
  });

  it("rejects an invalid contact e-mail", () => {
    const result = sellerApplicationSchema.safeParse({
      slug: "moje-dilna",
      name: "Moje dílna",
      contactEmail: "not-an-email",
    });
    expect(result.success).toBe(false);
  });
});

describe("media helpers", () => {
  it("allows only jpeg, png and webp", () => {
    expect(isAllowedImageType("image/webp")).toBe(true);
    expect(isAllowedImageType("image/gif")).toBe(false);
  });

  it("puts the user id in the first folder of the path", () => {
    expect(buildMediaPath("user-1", "file-1", "image/jpeg")).toBe("user-1/file-1.jpg");
  });
});
