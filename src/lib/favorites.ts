import { db } from "./db";

/** Ids of the products this user has saved (used to fill the hearts on product cards). */
export async function savedProductIds(userId: string | undefined): Promise<Set<string>> {
  if (!userId) return new Set();
  const rows = await db.favorite.findMany({ where: { userId }, select: { productId: true } });
  return new Set(rows.map((r) => r.productId));
}
