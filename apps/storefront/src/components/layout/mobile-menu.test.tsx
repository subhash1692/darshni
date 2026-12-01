import type { MenuItem } from "@darshni/commerce";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MobileMenu } from "./mobile-menu";

const menu: MenuItem[] = [
  { title: "New In", href: "/collections/new-arrivals", items: [] },
  {
    title: "Shop",
    href: "/collections/all",
    items: [
      {
        title: "Category",
        href: "/collections/all",
        items: [{ title: "Lehengas", href: "/collections/lehengas", items: [] }],
      },
    ],
  },
];

describe("MobileMenu", () => {
  it("opens and closes the navigation dialog", async () => {
    const user = userEvent.setup();
    render(<MobileMenu menu={menu} />);
    const dialog = screen.getByRole("dialog", { hidden: true });
    expect(dialog).not.toHaveAttribute("open");

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    expect(dialog).toHaveAttribute("open");
    expect(screen.getByRole("link", { name: "New In" })).toHaveAttribute(
      "href",
      "/collections/new-arrivals",
    );

    await user.click(screen.getByRole("button", { name: "Close menu" }));
    expect(dialog).not.toHaveAttribute("open");
  });

  it("closes when a link is chosen", async () => {
    const user = userEvent.setup();
    render(<MobileMenu menu={menu} />);
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    await user.click(screen.getByText("Shop"));
    await user.click(screen.getByRole("link", { name: "Lehengas" }));
    expect(screen.getByRole("dialog", { hidden: true })).not.toHaveAttribute("open");
  });
});
