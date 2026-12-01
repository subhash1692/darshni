import { cn } from "@/lib/cn";

const tones = {
  sample: "bg-charcoal text-ivory",
  sale: "bg-brand text-brand-contrast",
  new: "bg-surface text-ink",
  muted: "bg-surface-alt text-ink-muted",
} as const;

export function Badge({
  tone,
  children,
  className,
}: {
  tone: keyof typeof tones;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block px-2 py-0.5 text-[10px] font-medium tracking-[0.15em] uppercase",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
