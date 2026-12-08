import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CancelOrder } from "./cancel-order";

const state = vi.hoisted(() => ({ value: null as { error: string } | null, pending: false }));
vi.mock("@/lib/order-actions", () => ({ cancelOrder: vi.fn() }));
vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  useActionState: () => [state.value, vi.fn(), state.pending],
}));

const reasons = [
  { value: "wrong-size", label: "Wrong size or colour" },
  { value: "other", label: "Other reason" },
];

describe("CancelOrder", () => {
  beforeEach(() => {
    state.value = null;
    state.pending = false;
  });

  it("asks for a reason before the order can be cancelled", () => {
    render(<CancelOrder orderId="1005" reasons={reasons} />);
    const button = screen.getByRole("button", { name: "Yes, cancel this order" });
    const form = button.closest("form") as HTMLFormElement;
    expect(form.checkValidity()).toBe(false);
    screen.getByRole("radio", { name: "Wrong size or colour" }).click();
    expect(form.checkValidity()).toBe(true);
  });

  it("submits the order's numeric id", () => {
    render(<CancelOrder orderId="1005" reasons={reasons} />);
    const form = screen.getByRole("button", { name: "Yes, cancel this order" }).closest("form");
    expect(new FormData(form as HTMLFormElement).get("id")).toBe("1005");
  });

  it("keeps the form open and announces an error", () => {
    state.value = { error: "This order is already cancelled." };
    const { container } = render(<CancelOrder orderId="1005" reasons={reasons} />);
    expect(container.querySelector("details")?.open).toBe(true);
    expect(screen.getByRole("alert")).toHaveTextContent("This order is already cancelled.");
  });

  it("can't be submitted twice while cancelling", () => {
    state.pending = true;
    render(<CancelOrder orderId="1005" reasons={reasons} />);
    expect(screen.getByRole("button", { name: "Cancelling…" })).toBeDisabled();
  });
});
