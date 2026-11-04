import { describe, expect, it } from "vitest";
import { bannerDeadline, promotionLabel } from "./banner";

describe("promotionLabel", () => {
  it("builds a percent label from the promotion", () => {
    expect(promotionLabel({ type: "PERCENT", value: "30.00" })).toBe("−30%");
  });

  it("builds a fixed price label from the promotion", () => {
    expect(promotionLabel({ type: "FIXED_PRICE", value: "4990.00" })).toMatch(/^4\s990 сом$/);
  });

  it("shows nothing for a banner without a promotion", () => {
    expect(promotionLabel(null)).toBeNull();
    expect(promotionLabel(undefined)).toBeNull();
  });
});

describe("bannerDeadline", () => {
  it("prefers the end of the promotion", () => {
    expect(
      bannerDeadline({ promotion: { endsAt: "2030-01-01" }, slot: { endAt: "2031-01-01" } }),
    ).toBe("2030-01-01");
  });

  it("falls back to the end of the placement", () => {
    expect(bannerDeadline({ promotion: null, slot: { endAt: "2031-01-01" } })).toBe("2031-01-01");
  });
});
