import Image from "next/image";
import Link from "next/link";

/** Brand wordmark (docs/brand). The SVG is served as-is: it is vector and tiny, nothing to optimise. */
export function Logo() {
  return (
    <Link href="/" aria-label="DARSHNI home" className="inline-flex items-center">
      <Image
        src="/brand/darshni-wordmark.svg"
        alt=""
        width={173}
        height={36}
        unoptimized
        priority
        className="h-7 w-auto md:h-9"
      />
    </Link>
  );
}
