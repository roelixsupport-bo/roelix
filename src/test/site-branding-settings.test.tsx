import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  reload: vi.fn().mockResolvedValue(undefined),
  saveSiteSettings: vi.fn().mockResolvedValue(undefined),
  settings: {
    logo_url: "https://cdn.example.test/logo.png",
    favicon_url: null,
    logo_desktop_width_px: 200,
    logo_desktop_height_px: 64,
    logo_mobile_width_px: 136,
    logo_mobile_height_px: 44,
    storefront_content: {},
    updated_at: "",
  },
}));

vi.mock("@/lib/site-settings", () => ({
  DEFAULT_LOGO_DESKTOP_SIZE: { width: 200, height: 64 },
  DEFAULT_LOGO_MOBILE_SIZE: { width: 136, height: 44 },
  saveSiteSettings: mocks.saveSiteSettings,
  uploadBrandingImage: vi.fn(),
  useSiteSettings: () => ({ settings: mocks.settings, reload: mocks.reload }),
  validateBrandingImage: vi.fn(),
}));

import { SiteBrandingSettings } from "@/components/admin/site-branding-settings";

describe("responsive branding settings", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("saves separate desktop and mobile logo dimensions with the branding", async () => {
    render(<SiteBrandingSettings isArabic={false} />);

    fireEvent.change(screen.getAllByLabelText("Width (px)")[0]!, {
      target: { value: "240" },
    });
    fireEvent.change(screen.getAllByLabelText("Height (px)")[0]!, {
      target: { value: "72" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save branding" }));

    await waitFor(() =>
      expect(mocks.saveSiteSettings).toHaveBeenCalledWith({
        logo_url: "https://cdn.example.test/logo.png",
        favicon_url: null,
        logo_desktop_width_px: 240,
        logo_desktop_height_px: 72,
        logo_mobile_width_px: 136,
        logo_mobile_height_px: 44,
      }),
    );
    expect(mocks.reload).toHaveBeenCalledOnce();
  });

  it("does not save out-of-range dimensions", async () => {
    render(<SiteBrandingSettings isArabic={false} />);
    fireEvent.change(screen.getAllByLabelText("Width (px)")[0]!, {
      target: { value: "900" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save branding" }));

    expect(mocks.saveSiteSettings).not.toHaveBeenCalled();
  });
});
