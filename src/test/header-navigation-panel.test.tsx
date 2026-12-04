import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createHeaderNavItem: vi.fn().mockResolvedValue(undefined),
  fetchHeaderNavigation: vi.fn().mockResolvedValue([]),
}));

vi.mock("@/lib/header-navigation", () => ({
  createHeaderNavItem: mocks.createHeaderNavItem,
  createMegaMenuCard: vi.fn(),
  createMegaMenuLink: vi.fn(),
  deleteHeaderNavItem: vi.fn(),
  deleteMegaMenuCard: vi.fn(),
  deleteMegaMenuLink: vi.fn(),
  fetchHeaderNavigation: mocks.fetchHeaderNavigation,
  isAllowedNavigationUrl: (value: string) => {
    const trimmed = value.trim();
    if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
    try {
      return new URL(trimmed).protocol === "https:";
    } catch {
      return false;
    }
  },
  updateHeaderNavItem: vi.fn(),
  updateMegaMenuCard: vi.fn(),
  updateMegaMenuLink: vi.fn(),
}));

import { HeaderNavigationPanel } from "@/components/admin/header-navigation-panel";

describe("header navigation admin panel", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("creates bilingual top-level navigation and rejects unsafe destinations", async () => {
    render(<HeaderNavigationPanel isArabic={false} products={[]} categories={[]} />);

    fireEvent.change(await screen.findByLabelText("Title (English)"), {
      target: { value: "Bedding" },
    });
    fireEvent.change(screen.getByLabelText("Title (Arabic)"), {
      target: { value: "مفروشات" },
    });
    fireEvent.change(screen.getByLabelText("Destination URL"), {
      target: { value: "javascript:alert(1)" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add section" }));

    expect(mocks.createHeaderNavItem).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Destination URL"), {
      target: { value: "/shop" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add section" }));

    await waitFor(() =>
      expect(mocks.createHeaderNavItem).toHaveBeenCalledWith({
        title: "Bedding",
        title_ar: "مفروشات",
        slug_or_url: "/shop",
        has_mega_menu: true,
        is_active: true,
      }),
    );
  });
});
