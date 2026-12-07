import type { Filter } from "@darshni/commerce";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FilterPanel } from "./filter-panel";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const filters: Filter[] = [
  {
    id: "filter.v.availability",
    label: "Availability",
    type: "LIST",
    values: [
      { id: "a1", label: "In stock", count: 11, input: { available: true } },
      { id: "a0", label: "Out of stock", count: 1, input: { available: false } },
    ],
  },
  {
    id: "filter.v.price",
    label: "Price",
    type: "PRICE_RANGE",
    values: [{ id: "p", label: "Price", count: 0, input: { price: { min: 0, max: 4999 } } }],
  },
];

function renderPanel(sp: Record<string, string>) {
  render(<FilterPanel formId="f" action="/collections/all" filters={filters} sp={sp} />);
  return screen.getByRole("button", { name: "Apply filters" }).closest("form") as HTMLFormElement;
}

describe("FilterPanel", () => {
  it("accepts the bounds set by a quick price range, so Apply filters is not blocked", () => {
    // Regression: step=100 made ₹2,499 an invalid value and the browser refused to submit.
    const form = renderPanel({ max: "2499" });
    expect(screen.getByLabelText("To (₹)")).toHaveValue(2499);
    expect(form.checkValidity()).toBe(true);
  });

  it("offers only 'In stock only', never a misleading 'Out of stock' option", () => {
    renderPanel({});
    expect(screen.getByRole("checkbox", { name: /In stock only/ })).toBeInTheDocument();
    expect(screen.queryByText(/Out of stock/)).toBeNull();
  });
});
