import type { Product } from "@darshni/commerce";
import { getCommerceProvider } from "@darshni/commerce/server";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProductCard } from "./product-card";

const provider = getCommerceProvider("fixture");

async function product(handle: string): Promise<Product> {
  const p = await provider.getProduct(handle);
  if (!p) throw new Error(`missing fixture ${handle}`);
  return p;
}

describe("ProductCard", () => {
  it("labels sample products and links to the product page", async () => {
    const p = await product("burgundy-velvet-straight-suit");
    render(<ProductCard product={p} sizes="25vw" />);
    expect(screen.getByText("Sample")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", `/products/${p.handle}`);
    expect(screen.getByRole("heading", { name: p.title })).toBeInTheDocument();
    expect(screen.getByText("₹8,990")).toBeInTheDocument();
  });

  it("shows sale and original prices for discounted products", async () => {
    render(<ProductCard product={await product("ivory-chikankari-anarkali-set")} sizes="25vw" />);
    expect(screen.getByText("Sale")).toBeInTheDocument();
    expect(screen.getByText("₹6,490")).toBeInTheDocument();
    expect(screen.getByText("₹7,990").tagName).toBe("S");
  });

  it("marks sold-out products and hides promotional badges", async () => {
    render(<ProductCard product={await product("charcoal-velvet-lehenga")} sizes="25vw" />);
    expect(screen.getByText("Sold out")).toBeInTheDocument();
    expect(screen.queryByText("Sale")).not.toBeInTheDocument();
  });
});
