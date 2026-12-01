import { beforeEach, describe, expect, it } from "vitest";
import { createLocalList } from "./local-list";

const list = createLocalList("test.list", 3);

beforeEach(() => window.localStorage.clear());

describe("createLocalList", () => {
  it("adds to the front, de-duplicates and caps length", () => {
    list.add("a");
    list.add("b");
    list.add("a");
    expect(list.get()).toEqual(["a", "b"]);
    list.add("c");
    list.add("d");
    expect(list.get()).toEqual(["d", "c", "a"]);
  });

  it("ignores corrupt or tampered storage", () => {
    window.localStorage.setItem("test.list", "{not json");
    expect(list.get()).toEqual([]);
    window.localStorage.setItem("test.list", JSON.stringify(["ok-handle", "<script>", 42]));
    expect(list.get()).toEqual(["ok-handle"]);
  });

  it("returns a stable reference until storage changes", () => {
    list.add("a");
    expect(list.get()).toBe(list.get());
  });
});
