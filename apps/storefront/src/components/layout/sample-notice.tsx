/** Says plainly which content is sample, so it's never mistaken for real products or offers. */
export function SampleNotice({ scope }: { scope: "all" | "homepage" }) {
  return (
    <p className="bg-charcoal px-4 py-1.5 text-center text-[11px] tracking-wide text-ivory">
      {scope === "all"
        ? "Development preview · All products, prices, images and copy are sample content"
        : "Development preview · Homepage banners, stories and announcements are sample content"}
    </p>
  );
}
