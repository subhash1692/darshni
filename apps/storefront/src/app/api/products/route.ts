import { z } from "zod";
import { commerce } from "@/lib/commerce";

/**
 * Read-only product lookup by handle, for the wishlist and recently viewed (ADR-0008).
 * Public catalogue data only — no customer data — so a short shared cache is safe.
 */
const handlesSchema = z
  .string()
  .max(24 * 101)
  .transform((s) => [...new Set(s.split(",").filter(Boolean))])
  .pipe(
    z
      .array(z.string().regex(/^[a-z0-9][a-z0-9-]{0,99}$/))
      .min(1)
      .max(24),
  );

export async function GET(request: Request) {
  const parsed = handlesSchema.safeParse(new URL(request.url).searchParams.get("handles") ?? "");
  if (!parsed.success) {
    return Response.json(
      { error: "Provide 1–24 comma-separated product handles." },
      { status: 400 },
    );
  }
  const products = await commerce.getProductsByHandles(parsed.data);
  return Response.json(
    { products },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } },
  );
}
