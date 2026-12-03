"use client";

import { Ruler, X } from "lucide-react";
import { useRef } from "react";
import { Badge } from "@/components/ui/badge";

/** Sample measurements until real size charts come from Shopify (metaobject) in Phase 3. */
const ROWS = [
  { size: "XS", bust: 32, waist: 26, hip: 35 },
  { size: "S", bust: 34, waist: 28, hip: 37 },
  { size: "M", bust: 36, waist: 30, hip: 39 },
  { size: "L", bust: 38, waist: 32, hip: 41 },
  { size: "XL", bust: 40, waist: 34, hip: 43 },
];

export function SizeGuide() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className="inline-flex items-center gap-1.5 text-xs text-ink underline underline-offset-4"
      >
        <Ruler aria-hidden className="size-4" strokeWidth={1.5} />
        Size guide
      </button>
      <dialog
        ref={ref}
        aria-labelledby="size-guide-title"
        className="m-auto w-[min(32rem,92vw)] bg-surface p-0 text-ink backdrop:bg-charcoal/50"
        onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 id="size-guide-title" className="font-serif text-2xl text-brand">
            Size guide
          </h2>
          <button
            type="button"
            aria-label="Close size guide"
            className="inline-flex size-11 items-center justify-center"
            onClick={() => ref.current?.close()}
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div className="px-5 py-5">
          <Badge tone="sample">Sample measurements</Badge>
          <table className="mt-4 w-full text-left text-sm">
            <caption className="sr-only">Body measurements in inches</caption>
            <thead>
              <tr className="border-b border-line text-xs tracking-[0.12em] text-ink-muted uppercase">
                <th scope="col" className="py-2">
                  Size
                </th>
                <th scope="col" className="py-2">
                  Bust (in)
                </th>
                <th scope="col" className="py-2">
                  Waist (in)
                </th>
                <th scope="col" className="py-2">
                  Hip (in)
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.size} className="border-b border-line">
                  <th scope="row" className="py-2 font-medium">
                    {r.size}
                  </th>
                  <td className="py-2">{r.bust}</td>
                  <td className="py-2">{r.waist}</td>
                  <td className="py-2">{r.hip}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-xs text-ink-muted">
            Measure over light clothing. If you are between sizes, choose the larger size.
          </p>
        </div>
      </dialog>
    </>
  );
}
