import type { MenuItem } from "@darshni/commerce";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DesktopNav } from "./desktop-nav";

const menu: MenuItem[] = [
  {
    title: "Shop",
    href: "/collections/all",
    items: [
      {
        title: "Occasion",
        href: "/collections/all",
        items: [{ title: "Wedding", href: "/collections/the-wedding-edit", items: [] }],
      },
    ],
  },
];

describe("DesktopNav", () => {
  it("toggles the mega menu with aria-expanded and closes on Escape", async () => {
    const user = userEvent.setup();
    render(<DesktopNav items={menu} />);
    const trigger = screen.getByRole("button", { name: "Shop" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Wedding" })).not.toBeInTheDocument();

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Wedding" })).toBeVisible();

    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });
});
