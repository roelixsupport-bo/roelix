import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  reload: vi.fn().mockResolvedValue(undefined),
  saveSupportContacts: vi.fn().mockResolvedValue(undefined),
  settings: {
    support_email: "help@example.test",
    support_email_visible: true,
    support_phone: "",
    support_phone_visible: false,
    support_whatsapp: "",
    support_whatsapp_visible: false,
  },
}));

vi.mock("@/lib/site-settings", () => ({
  saveSupportContacts: mocks.saveSupportContacts,
  useSiteSettings: () => ({ settings: mocks.settings, reload: mocks.reload }),
}));

import { SupportContactSettings } from "@/components/admin/support-contact-settings";

describe("support contact settings", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("saves editable contact details with independent visibility settings", async () => {
    render(<SupportContactSettings isArabic={false} />);

    fireEvent.change(screen.getByLabelText("Support phone"), {
      target: { value: "+20 100 123 4567" },
    });
    fireEvent.click(screen.getByLabelText("Show phone contact"));
    fireEvent.change(screen.getByLabelText("WhatsApp number"), {
      target: { value: "+20 100 987 6543" },
    });
    fireEvent.click(screen.getByLabelText("Show WhatsApp contact"));
    fireEvent.click(screen.getByRole("button", { name: "Save contact details" }));

    await waitFor(() =>
      expect(mocks.saveSupportContacts).toHaveBeenCalledWith({
        support_email: "help@example.test",
        support_email_visible: true,
        support_phone: "+20 100 123 4567",
        support_phone_visible: true,
        support_whatsapp: "+20 100 987 6543",
        support_whatsapp_visible: true,
      }),
    );
    expect(mocks.reload).toHaveBeenCalledOnce();
  });

  it("requires a value before enabling a contact method", () => {
    render(<SupportContactSettings isArabic={false} />);
    fireEvent.click(screen.getByLabelText("Show phone contact"));
    fireEvent.click(screen.getByRole("button", { name: "Save contact details" }));

    expect(mocks.saveSupportContacts).not.toHaveBeenCalled();
  });
});
