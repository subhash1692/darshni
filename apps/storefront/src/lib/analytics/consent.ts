"use client";

import { useSyncExternalStore } from "react";

/**
 * The visitor's analytics/marketing cookie choice (ADR-0014), kept in localStorage.
 * - "unknown": server render and hydration — show nothing, load nothing.
 * - null: not decided yet — show the banner, load nothing.
 * - "granted" / "denied": decided.
 * The key is versioned so a materially changed notice can ask again.
 */
export type ConsentChoice = "granted" | "denied";
export type ConsentState = ConsentChoice | null | "unknown";

export const CONSENT_KEY = "darshni.consent.v1";

const listeners = new Set<() => void>();
/** Fallback when localStorage is unavailable; lasts for the page's lifetime. */
let memory: ConsentChoice | null = null;

function read(): ConsentChoice | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    return raw === "granted" || raw === "denied" ? raw : null;
  } catch {
    return null; // storage blocked: treat as undecided, so nothing loads
  }
}

function notify() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === CONSENT_KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const consent = {
  get: read,
  set(choice: ConsentChoice) {
    try {
      window.localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      // Not persisted (privacy mode); the choice still applies to this page.
      memory = choice;
    }
    notify();
  },
  /** Forget the choice so the banner asks again ("Cookie preferences"). */
  reset() {
    memory = null;
    try {
      window.localStorage.removeItem(CONSENT_KEY);
    } catch {
      // ignore
    }
    notify();
  },
  use: (): ConsentState =>
    useSyncExternalStore(
      subscribe,
      () => read() ?? memory,
      () => "unknown" as const,
    ),
  /** True only after an explicit "Accept". */
  granted: () => (read() ?? memory) === "granted",
};
