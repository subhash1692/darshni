import type { Product } from "@darshni/commerce";
import { getCommerceProvider } from "@darshni/commerce/server";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { ProductForm } from "./product-form";

async function product(handle: string): Promise<Product> {
  const p = await getCommerceProvider("fixture").getProduct(handle);
  if (!p) throw new Error(handle);
  return p;
}

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
});

describe("ProductForm", () => {
  it("preselects the first available size and shows stock", async () => {
    render(
      <ProductForm
        product={await product("charcoal-georgette-palazzo-suit")}
        whatsappNumber={null}
      />,
    );
    // XS and S are sold out in the fixture.
    expect(screen.getByRole("radio", { name: "M" })).toBeChecked();
    expect(screen.getByText("In stock")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "XS, sold out" })).not.toBeChecked();
  });

  it("updates availability and the URL when a size changes", async () => {
    const user = userEvent.setup();
    const p = await product("charcoal-georgette-palazzo-suit");
    render(<ProductForm product={p} whatsappNumber={null} />);
    await user.click(screen.getByRole("radio", { name: "S, sold out" }));
    expect(screen.getByText("Sold out in this size")).toBeInTheDocument();
    expect(window.location.search).toContain(encodeURIComponent(`sample-variant-${p.handle}-s`));
  });

  it("restores the variant from a shared link", async () => {
    const p = await product("burgundy-velvet-straight-suit");
    window.history.replaceState(null, "", `/?variant=sample-variant-${p.handle}-l`);
    render(<ProductForm product={p} whatsappNumber={null} />);
    expect(await screen.findByRole("radio", { name: "L" })).toBeChecked();
  });

  it("keeps purchase disabled until the cart exists and bounds quantity", async () => {
    const user = userEvent.setup();
    render(
      <ProductForm
        product={await product("burgundy-velvet-straight-suit")}
        whatsappNumber={null}
      />,
    );
    for (const b of screen.getAllByRole("button", { name: "Add to bag", hidden: true }))
      expect(b).toBeDisabled();
    expect(screen.getByRole("button", { name: "Decrease quantity" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    expect(screen.getByLabelText("Quantity")).toHaveValue(2);
  });

  it("shows WhatsApp help only when a number is configured", async () => {
    const p = await product("burgundy-velvet-straight-suit");
    const { unmount } = render(<ProductForm product={p} whatsappNumber={null} />);
    expect(screen.queryByText(/WhatsApp/)).not.toBeInTheDocument();
    unmount();
    render(<ProductForm product={p} whatsappNumber="919876543210" />);
    expect(screen.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute(
      "href",
      expect.stringMatching(/^https:\/\/wa\.me\/919876543210\?text=/),
    );
  });

  it("hides the size guide for single-size products", async () => {
    render(
      <ProductForm product={await product("ivory-unstitched-suit-fabric")} whatsappNumber={null} />,
    );
    expect(screen.queryByRole("button", { name: "Size guide" })).not.toBeInTheDocument();
    expect(screen.getByText("Free size")).toBeInTheDocument();
  });
});
