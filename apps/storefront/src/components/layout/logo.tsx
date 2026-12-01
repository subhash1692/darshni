import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="/"
      className="font-serif text-2xl tracking-[0.35em] text-brand md:text-3xl"
      aria-label="DARSHNI home"
    >
      DARSHNI
    </Link>
  );
}
