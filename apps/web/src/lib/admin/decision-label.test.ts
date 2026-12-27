import { describe, expect, it } from "vitest";
import { getDecisionLabel } from "./decision-label";

const approved = { decision: "approved", createdAt: "2026-02-01T00:00:00Z" } as const;
const rejected = { decision: "rejected", createdAt: "2026-03-01T00:00:00Z" } as const;

describe("getDecisionLabel", () => {
  it("names an approval and a rejection", () => {
    expect(getDecisionLabel(approved, undefined, approved.createdAt)).toBe("Schváleno");
    expect(getDecisionLabel(rejected, undefined, null)).toBe("Zamítnuto");
  });

  it("names a rejection after an approval a suspension", () => {
    expect(getDecisionLabel(rejected, approved, approved.createdAt)).toBe("Pozastaveno");
    // The approval is older than the history.
    expect(getDecisionLabel(rejected, undefined, "2026-01-01T00:00:00Z")).toBe("Pozastaveno");
  });

  it("does not call a repeated or an earlier rejection a suspension", () => {
    expect(getDecisionLabel(rejected, rejected, "2026-01-01T00:00:00Z")).toBe("Zamítnuto");
    expect(getDecisionLabel(rejected, undefined, "2026-04-01T00:00:00Z")).toBe("Zamítnuto");
  });
});
