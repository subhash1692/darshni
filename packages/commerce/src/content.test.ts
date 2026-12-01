import { describe, expect, it } from "vitest";
import { fixtureProvider as p } from "./fixture-provider.ts";
import { POLICY_HANDLES } from "./types.ts";

describe("fixture content", () => {
  it("provides every standard policy, labelled as sample", async () => {
    for (const handle of POLICY_HANDLES) {
      const policy = await p.getPolicy(handle);
      expect(policy?.handle).toBe(handle);
      expect(policy?.isSample).toBe(true);
    }
  });

  it("provides the pages the menus link to, and null for unknown pages", async () => {
    for (const handle of ["our-story", "contact", "size-guide", "help"]) {
      expect((await p.getPage(handle))?.title).toBeTruthy();
    }
    expect(await p.getPage("nope")).toBeNull();
  });
});
