/**
 * For non-essential data (menus, homepage rails, recommendations): if Shopify fails, log
 * and fall back instead of failing the whole page. Essential data (the product on a
 * product page, the bag) still surfaces errors so nothing wrong is shown silently.
 */
export async function optional<T>(work: Promise<T>, fallback: T, label: string): Promise<T> {
  try {
    return await work;
  } catch (error) {
    console.error(`[degraded] ${label}: ${(error as Error).message}`);
    return fallback;
  }
}
