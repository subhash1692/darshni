import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { wishlist } from "@/lib/local-list";
import { WishlistButton } from "./wishlist-button";

beforeEach(() => window.localStorage.clear());

describe("WishlistButton", () => {
  it("toggles the product in the wishlist", async () => {
    const user = userEvent.setup();
    render(<WishlistButton handle="rose-organza-sharara-set" title="Rose Organza Sharara Set" />);
    const button = screen.getByRole("button", {
      name: "Save Rose Organza Sharara Set to wishlist",
    });
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(button);
    expect(wishlist.get()).toEqual(["rose-organza-sharara-set"]);
    expect(screen.getByRole("button", { name: /Remove/ })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: /Remove/ }));
    expect(wishlist.get()).toEqual([]);
  });
});
