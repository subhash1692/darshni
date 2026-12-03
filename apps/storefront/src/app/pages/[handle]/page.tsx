import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { RichText } from "@/components/rich-text";
import { Badge } from "@/components/ui/badge";
import { commerce } from "@/lib/commerce";
import { robots } from "@/lib/seo";

const HANDLE = /^[a-z0-9][a-z0-9-]{0,99}$/;

async function load(handle: string) {
  return HANDLE.test(handle) ? commerce.getPage(handle) : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/pages/[handle]">): Promise<Metadata> {
  const page = await load((await params).handle);
  if (!page) return {};
  return {
    title: page.seoTitle ?? page.title,
    description: page.seoDescription ?? undefined,
    alternates: { canonical: `/pages/${page.handle}` },
    robots: robots(true),
  };
}

/** Content pages come from Shopify (Online Store → Pages). */
export default async function ContentPage({ params }: PageProps<"/pages/[handle]">) {
  const page = await load((await params).handle);
  if (!page) notFound();
  const path = `/pages/${page.handle}`;
  const hasBody = page.body.replace(/<[^>]*>/g, "").trim().length > 0;
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 md:px-6 md:py-12">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: page.title, href: path },
        ]}
      />
      {page.isSample ? (
        <Badge tone="sample" className="mt-6">
          Sample text
        </Badge>
      ) : null}
      <h1 className="mt-4 font-serif text-4xl text-brand md:text-5xl">{page.title}</h1>
      <div className="mt-6">
        {hasBody ? (
          <RichText html={page.body} />
        ) : (
          <p className="text-ink-muted">This page is being written. Please check back soon.</p>
        )}
      </div>
    </article>
  );
}
