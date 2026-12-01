import type { Product } from "@darshni/commerce";
import { getCommerceProvider } from "@darshni/commerce/server";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CartProvider } from "@/components/cart/cart-context";
import { ProductForm as Form } from "./product-form";

// Server Actions run on the server; component tests only check the form's wiring.
vi.mock("@/lib/cart-actions", () => ({
  addToCart: vi.fn(async () => ({ cart: null, notices: [] })),
  updateLine: vi.fn(),
  removeLine: vi.fn(),
  applyDiscount: vi.fn(),
  removeDiscount: vi.fn(),
  checkout: vi.fn(),
}));

function ProductForm(props: React.ComponentProps<typeof Form>) {
  return (
    <CartProvider>
      <Form {...props} />
    </CartProvider>
  );
}

async function product(handle: string): Promise<Product> {
  const p = await getCommerceProvider("fixture").getProduct(handle);
  if (!p) throw new Error(handle);
  return p;
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ cart: null })),
  );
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

  it("submits the handle, options and quantity, never a price", async () => {
    const { container } = render(
      <ProductForm
        product={await product("burgundy-velvet-straight-suit")}
        whatsappNumber={null}
      />,
    );
    const form = container.querySelector("form");
    if (!form) throw new Error("form missing");
    const data = new FormData(form);
    expect(data.get("handle")).toBe("burgundy-velvet-straight-suit");
    expect(data.get("option.Size")).toBe("XS");
    expect(data.get("option.Colour")).toBe("Burgundy");
    expect(data.get("quantity")).toBe("1");
    expect([...data.keys()].some((k) => /price|amount/i.test(k))).toBe(false);
  });

  it("enables purchase for available sizes and disables it for sold-out ones", async () => {
    const user = userEvent.setup();
    render(
      <ProductForm
        product={await product("charcoal-georgette-palazzo-suit")}
        whatsappNumber={null}
      />,
    );
    expect(screen.getAllByRole("button", { name: "Add to bag", hidden: true })[0]).toBeEnabled();
    await user.click(screen.getByRole("radio", { name: "S, sold out" }));
    expect(screen.getAllByRole("button", { name: "Sold out", hidden: true })[0]).toBeDisabled();
    expect(screen.getByRole("button", { name: "Buy now" })).toBeDisabled();
  });

  it("bounds quantity between 1 and 10", async () => {
    const user = userEvent.setup();
    render(
      <ProductForm
        product={await product("burgundy-velvet-straight-suit")}
        whatsappNumber={null}
      />,
    );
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
