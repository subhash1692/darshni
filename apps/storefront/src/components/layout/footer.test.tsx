import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Footer } from "./footer";

describe("Footer", () => {
  it("links to the official social profiles in a new tab", () => {
    render(<Footer menu={[]} />);
    const instagram = screen.getByRole("link", { name: "Instagram (opens in a new tab)" });
    expect(instagram).toHaveAttribute("href", "https://www.instagram.com/darshnistore/");
    expect(instagram).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByRole("link", { name: "Facebook (opens in a new tab)" })).toHaveAttribute(
      "href",
      "https://www.facebook.com/darshnistore",
    );
  });
});
