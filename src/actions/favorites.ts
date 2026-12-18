"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { userOrNull, type ActionResult } from "@/lib/guards";
import { uuid } from "@/lib/validation/shop";

/** Save or un-save a product for the logged-in user. The server decides: login, valid id, product exists and is active. */
export async function toggleFavorite(productId: string): Promise<ActionResult<{ saved: boolean }>> {
  const user = await userOrNull();
  if (!user) return { ok: false, error: "Please log in to save items" };
  const id = uuid.safeParse(productId);
  if (!id.success) return { ok: false, error: "That product was not found" };
  const existing = await db.favorite.findUnique({ where: { userId_productId: { userId: user.id, productId: id.data } }, select: { id: true } });
  if (existing) {
    await db.favorite.delete({ where: { id: existing.id } });
    revalidatePath("/", "layout");
    return { ok: true, data: { saved: false } };
  }
  const product = await db.product.findFirst({ where: { id: id.data, isActive: true }, select: { id: true } });
  if (!product) return { ok: false, error: "That product is no longer available" };
  await db.favorite.upsert({ where: { userId_productId: { userId: user.id, productId: product.id } }, update: {}, create: { userId: user.id, productId: product.id } });
  revalidatePath("/", "layout");
  return { ok: true, data: { saved: true } };
}
