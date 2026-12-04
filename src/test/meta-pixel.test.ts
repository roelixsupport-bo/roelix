import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { trackMetaEvent, trackPurchaseOnce } from "@/utils/metaPixel";

describe("Meta Pixel commerce events", () => {
  beforeEach(() => {
    localStorage.clear();
    delete window.fbq;
    delete window._fbq;
  });

  afterEach(() => {
    localStorage.clear();
    delete window.fbq;
    delete window._fbq;
    vi.restoreAllMocks();
  });

  it("does not throw when the Pixel is unavailable", () => {
    expect(
      trackMetaEvent("AddToCart", {
        content_ids: ["pillow"],
        currency: "EGP",
      }),
    ).toBe(false);
  });

  it("sends a confirmed purchase once per order ID", () => {
    const fbq = vi.fn();
    window.fbq = fbq;
    const purchase = {
      content_ids: ["pillow"],
      contents: [{ id: "pillow", quantity: 2 }],
      num_items: 2,
      value: 1200,
      currency: "EGP" as const,
    };

    expect(trackPurchaseOnce("RX-ORDER-1", purchase)).toBe(true);
    expect(trackPurchaseOnce("RX-ORDER-1", purchase)).toBe(false);
    expect(fbq).toHaveBeenCalledTimes(1);
    expect(fbq).toHaveBeenCalledWith("track", "Purchase", {
      ...purchase,
      order_id: "RX-ORDER-1",
    });
  });
});
