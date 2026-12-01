import type { Metadata } from "next";
import { HomepageSection } from "@/components/sections/homepage-section";
import { commerce } from "@/lib/commerce";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const home = await commerce.getHomepage();
  return (
    <>
      {home.sections.map((section, index) => (
        <HomepageSection key={`${section.type}-${index}`} section={section} />
      ))}
    </>
  );
}
