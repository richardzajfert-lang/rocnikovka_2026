import { describe, expect, it } from "vitest";
import {
  isSuspended,
  isValidCompanyNumber,
  sellerApplicationSchema,
  sellerReviewSchema,
  sellerSlugSchema,
  suggestSlug,
} from "./seller";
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

describe("suggestSlug", () => {
  it.each([
    ["Dílna U Šípku", "dilna-u-sipku"],
    ["  Len & Vlna! ", "len-vlna"],
    [`${"a".repeat(49)} b`, "a".repeat(49)],
    ["???", ""],
  ])("turns %j into %j", (name, slug) => {
    expect(suggestSlug(name)).toBe(slug);
  });
});

const application = {
  slug: "moje-dilna",
  name: "  Moje dílna  ",
  city: "Brno",
  craft: "keramika",
  description: "Hrnky a misky.",
  contactEmail: "Dilna@Example.cz",
  addressStreet: "Krátká 2",
  addressCity: "Brno",
  addressPostalCode: "602 00",
};

describe("sellerApplicationSchema", () => {
  it("accepts an application without the optional details and normalizes it", () => {
    expect(sellerApplicationSchema.parse(application)).toEqual({
      ...application,
      name: "Moje dílna",
      contactEmail: "dilna@example.cz",
      addressPostalCode: "60200",
      quote: null,
      companyNumber: null,
    });
  });

  it("stores empty optional fields as null", () => {
    const result = sellerApplicationSchema.parse({ ...application, quote: " ", companyNumber: "" });
    expect(result).toMatchObject({ quote: null, companyNumber: null });
  });

  it.each([
    "slug",
    "name",
    "city",
    "craft",
    "description",
    "contactEmail",
    "addressStreet",
    "addressCity",
    "addressPostalCode",
  ])("requires %s", (field) => {
    const result = sellerApplicationSchema.safeParse({ ...application, [field]: " " });
    expect(result.error?.issues[0]?.path).toEqual([field]);
  });

  it.each([
    ["contactEmail", "not-an-email"],
    ["addressPostalCode", "6020"],
    ["companyNumber", "27074359"],
    ["quote", "a".repeat(301)],
  ])("rejects an invalid %s", (field, value) => {
    expect(sellerApplicationSchema.safeParse({ ...application, [field]: value }).success).toBe(
      false,
    );
  });
});

describe("isValidCompanyNumber", () => {
  // The last three have a checksum remainder of 0, 1 and 10.
  it.each(["27074358", "25596641", "00000001", "10000020", "00000051"])("accepts %s", (value) => {
    expect(isValidCompanyNumber(value)).toBe(true);
  });

  it.each(["27074359", "2707435", "270743588", "2707435x", ""])("rejects %j", (value) => {
    expect(isValidCompanyNumber(value)).toBe(false);
  });
});

describe("sellerReviewSchema", () => {
  it("approves without a reason", () => {
    expect(sellerReviewSchema.parse({ decision: "approved", reason: "ignored" })).toEqual({
      decision: "approved",
    });
  });

  it("trims the reason and counts a line break as one character", () => {
    const reason = `${"a".repeat(998)}\r\nb`;
    expect(sellerReviewSchema.parse({ decision: "rejected", reason: ` ${reason} ` })).toEqual({
      decision: "rejected",
      reason: reason.replace("\r", ""),
    });
  });

  it.each([undefined, "", " \r\n ", "a".repeat(1001)])("refuses the reason %j", (reason) => {
    const result = sellerReviewSchema.safeParse({ decision: "rejected", reason });
    expect(result.error?.issues[0]?.path).toEqual(["reason"]);
  });

  it.each(["pending", "", undefined])("refuses the decision %j", (decision) => {
    expect(sellerReviewSchema.safeParse({ decision, reason: "Text" }).success).toBe(false);
  });
});

describe("isSuspended", () => {
  const approvedAt = "2026-01-01T00:00:00Z";
  it.each([
    ["rejected", approvedAt, true],
    ["rejected", null, false],
    ["pending", approvedAt, false],
    ["approved", approvedAt, false],
  ] as const)("%s, approved at %s: %s", (status, approved, expected) => {
    expect(isSuspended({ status, approvedAt: approved })).toBe(expected);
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
