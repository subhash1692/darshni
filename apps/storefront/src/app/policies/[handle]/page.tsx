import { POLICY_HANDLES, type PolicyHandle } from "@darshni/commerce";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { RichText } from "@/components/rich-text";
import { Badge } from "@/components/ui/badge";
import { commerce } from "@/lib/commerce";
import { robots } from "@/lib/seo";

const isPolicyHandle = (h: string): h is PolicyHandle =>
  (POLICY_HANDLES as readonly string[]).includes(h);

export function generateStaticParams() {
  return POLICY_HANDLES.map((handle) => ({ handle }));
}

async function load(handle: string) {
  return isPolicyHandle(handle) ? commerce.getPolicy(handle) : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/policies/[handle]">): Promise<Metadata> {
  const policy = await load((await params).handle);
  if (!policy) return {};
  return {
    title: policy.title,
    alternates: { canonical: `/policies/${policy.handle}` },
    robots: robots(true),
  };
}

/** Store policies come from Shopify (Settings → Policies). Unpublished ones are a 404. */
export default async function PolicyPage({ params }: PageProps<"/policies/[handle]">) {
  const policy = await load((await params).handle);
  if (!policy) notFound();
  const path = `/policies/${policy.handle}`;
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 md:px-6 md:py-12">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: policy.title, href: path },
        ]}
      />
      {policy.isSample ? (
        <Badge tone="sample" className="mt-6">
          Sample text
        </Badge>
      ) : null}
      <h1 className="mt-4 font-serif text-4xl text-brand md:text-5xl">{policy.title}</h1>
      <div className="mt-6">
        <RichText html={policy.body} />
      </div>
    </article>
  );
}
