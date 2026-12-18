import { describe, expect, it } from "vitest";

import { metaDescription } from "../meta-description";

describe("metaDescription", () => {
  it("keeps short text unchanged", () => {
    expect(metaDescription("Texto curto.")).toBe("Texto curto.");
  });

  it("cuts long text at a word boundary within the limit", () => {
    const text = "palavra ".repeat(40).trim();
    const result = metaDescription(text);
    expect(result.length).toBeLessThanOrEqual(160);
    expect(result.endsWith("palavra…")).toBe(true);
  });

  it("drops trailing punctuation before the ellipsis", () => {
    const text = `${"a".repeat(150)}, ${"b".repeat(30)}`;
    expect(metaDescription(text)).toBe(`${"a".repeat(150)}…`);
  });
});
