"use client";

import { useSyncExternalStore } from "react";

const EMPTY: readonly string[] = Object.freeze([]);
const HANDLE = /^[a-z0-9][a-z0-9-]{0,99}$/;

/**
 * A small list of product handles persisted in localStorage (ADR-0008).
 * Stores handles only — never prices or stock. Syncs across tabs.
 */
export function createLocalList(key: string, max: number) {
  const listeners = new Set<() => void>();
  let cacheRaw: string | null = null;
  let cache: readonly string[] = EMPTY;

  function read(): readonly string[] {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return EMPTY; // storage blocked (privacy mode)
    }
    if (raw === cacheRaw) return cache;
    cacheRaw = raw;
    try {
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      cache = Array.isArray(parsed)
        ? parsed.filter((h): h is string => typeof h === "string" && HANDLE.test(h)).slice(0, max)
        : EMPTY;
    } catch {
      cache = EMPTY;
    }
    return cache;
  }

  function write(next: string[]) {
    try {
      window.localStorage.setItem(key, JSON.stringify(next.slice(0, max)));
    } catch {
      // Ignore quota or privacy-mode errors; the list just won't persist.
    }
    listeners.forEach((l) => l());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => e.key === key && listener();
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  return {
    get: read,
    has: (handle: string) => read().includes(handle),
    /** Adds to the front, removing any earlier copy. */
    add: (handle: string) => write([handle, ...read().filter((h) => h !== handle)]),
    remove: (handle: string) => write(read().filter((h) => h !== handle)),
    toggle(handle: string) {
      if (read().includes(handle)) this.remove(handle);
      else this.add(handle);
    },
    /** Subscribes a component. Empty on the server and during hydration. */
    useList: () => useSyncExternalStore(subscribe, read, () => EMPTY),
  };
}

export const wishlist = createLocalList("darshni.wishlist", 50);
export const recentlyViewed = createLocalList("darshni.recently-viewed", 12);
