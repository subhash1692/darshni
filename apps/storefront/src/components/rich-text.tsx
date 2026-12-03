import { sanitizeRichText } from "@/lib/sanitize";

/** Renders sanitised Shopify rich text with brand typography. Server-only. */
export function RichText({ html }: { html: string }) {
  return (
    <div
      className="max-w-none text-base leading-relaxed text-ink-muted [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:border-l-2 [&_blockquote]:border-line [&_blockquote]:pl-4 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:text-brand [&_h3]:mt-8 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:text-ink [&_li]:mt-1 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-4 [&_strong]:text-ink [&_table]:mt-4 [&_table]:w-full [&_table]:text-sm [&_td]:border-b [&_td]:border-line [&_td]:py-2 [&_th]:border-b [&_th]:border-line [&_th]:py-2 [&_th]:text-left [&_th]:text-ink [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6"
      dangerouslySetInnerHTML={{ __html: sanitizeRichText(html) }}
    />
  );
}
