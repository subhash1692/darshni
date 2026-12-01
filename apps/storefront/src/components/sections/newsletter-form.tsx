"use client";

import { useId, useState } from "react";

/** UI only. Email marketing integration is a Phase 4 decision; nothing is sent anywhere. */
export function NewsletterForm() {
  const id = useId();
  const [message, setMessage] = useState("");

  return (
    <form
      className="mt-8"
      onSubmit={(e) => {
        e.preventDefault();
        setMessage("Thank you. Newsletter sign-up is not connected yet — nothing was submitted.");
      }}
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor={`${id}-email`} className="sr-only">
          Email address
        </label>
        <input
          id={`${id}-email`}
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="Email address"
          className="h-12 flex-1 border border-ivory/60 bg-transparent px-4 text-sm text-ivory placeholder:text-ivory/80 focus-visible:outline-gold"
        />
        <button
          type="submit"
          className="h-12 bg-ivory px-8 text-xs font-medium tracking-[0.2em] text-brand uppercase transition-colors hover:bg-sand"
        >
          Subscribe
        </button>
      </div>
      <p role="status" className="mt-4 min-h-5 text-xs text-ivory">
        {message}
      </p>
    </form>
  );
}
