import { describe, expect, it, vi } from "vitest";
vi.mock("@/lib/supabase", () => ({ supabase: {} }));

import { DEFAULT_STOCK_STATUS_SETTINGS, stockStatusLabel } from "@/lib/site-settings";

describe("storefront stock status labels", () => {
  it("uses safe bilingual labels without exposing stock counts by default", () => {
    expect(stockStatusLabel(12, "en", DEFAULT_STOCK_STATUS_SETTINGS)).toBe("In Stock");
    expect(stockStatusLabel(1, "ar", DEFAULT_STOCK_STATUS_SETTINGS)).toBe("متوفر");
    expect(stockStatusLabel(0, "en", DEFAULT_STOCK_STATUS_SETTINGS)).toBe("Out of Stock");
    expect(stockStatusLabel(-2, "ar", DEFAULT_STOCK_STATUS_SETTINGS)).toBe("غير متوفر");
  });

  it("shows exact quantities only when exact-count mode is selected", () => {
    const settings = {
      ...DEFAULT_STOCK_STATUS_SETTINGS,
      stock_display_mode: "exact_count" as const,
    };
    expect(stockStatusLabel(5, "en", settings)).toBe("Available in stock (5)");
    expect(stockStatusLabel(5, "ar", settings)).toBe("متوفر في المخزون (5)");
    expect(stockStatusLabel(0, "en", settings)).toBe("Out of Stock");
  });
});
