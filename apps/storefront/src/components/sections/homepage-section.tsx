import type { HomepageSection as Section } from "@darshni/commerce";
import { BrandStory } from "./brand-story";
import { Collections } from "./collections";
import { Editorial } from "./editorial";
import { Hero } from "./hero";
import { Instagram } from "./instagram";
import { Newsletter } from "./newsletter";
import { ProductRail } from "./product-rail";
import { Testimonials } from "./testimonials";
import { Tiles } from "./tiles";

/** Maps configured homepage section data to components. Order comes from the data. */
export function HomepageSection({ section }: { section: Section }) {
  switch (section.type) {
    case "hero":
      return <Hero {...section} />;
    case "tiles":
      return <Tiles {...section} />;
    case "productRail":
      return <ProductRail {...section} />;
    case "collections":
      return <Collections {...section} />;
    case "editorial":
      return <Editorial {...section} />;
    case "testimonials":
      return <Testimonials {...section} />;
    case "brandStory":
      return <BrandStory {...section} />;
    case "instagram":
      return <Instagram {...section} />;
    case "newsletter":
      return <Newsletter {...section} />;
    default: {
      const unknown: never = section;
      return unknown;
    }
  }
}
