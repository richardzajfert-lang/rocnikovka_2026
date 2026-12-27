import { describe, expect, it } from "vitest";
import { getReachableUrl } from "./supabase-url";

describe("getReachableUrl", () => {
  it.each(["http://127.0.0.1:54321", "http://localhost:54321/"])(
    "uses the address of the computer instead of %s",
    (url) => expect(getReachableUrl(url, "192.168.1.20:8081")).toBe("http://192.168.1.20:54321"),
  );

  it("keeps the local address without Expo", () => {
    expect(getReachableUrl("http://127.0.0.1:54321", undefined)).toBe("http://127.0.0.1:54321");
  });

  it("does not touch another address", () => {
    const url = "https://project.supabase.co";
    expect(getReachableUrl(url, "192.168.1.20:8081")).toBe(url);
    expect(getReachableUrl("http://localhost.example.com", "10.0.0.1:8081")).toBe(
      "http://localhost.example.com",
    );
  });
});
