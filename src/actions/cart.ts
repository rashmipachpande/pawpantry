"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { userOrNull, type ActionResult } from "@/lib/guards";
import { addToCartSchema, updateCartSchema, uuid } from "@/lib/validation/shop";

export async function addToCart(input: { variantId: string; quantity: number; isSubscription: boolean }): Promise<ActionResult> {
  const user = await userOrNull();
  if (!user) return { ok: false, error: "Please log in to add items to your cart" };
  const parsed = addToCartSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const { variantId, quantity, isSubscription } = parsed.data;

  const variant = await db.productVariant.findUnique({ where: { id: variantId }, include: { product: { select: { isActive: true } } } });
  if (!variant || !variant.product.isActive) return { ok: false, error: "This product is not available" };

  const existing = await db.cartItem.findUnique({ where: { userId_variantId_isSubscription: { userId: user.id, variantId, isSubscription } } });
  const newQty = (existing?.quantity ?? 0) + quantity;
  if (variant.stock === 0) return { ok: false, error: "This pack is out of stock" };
  if (newQty > variant.stock) return { ok: false, error: `Only ${variant.stock} in stock${existing ? ` (you already have ${existing.quantity} in your cart)` : ""}` };

  await db.cartItem.upsert({
    where: { userId_variantId_isSubscription: { userId: user.id, variantId, isSubscription } },
    update: { quantity: newQty },
    create: { userId: user.id, variantId, quantity, isSubscription },
  });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function updateCartItem(input: { cartItemId: string; quantity: number }): Promise<ActionResult> {
  const user = await userOrNull();
  if (!user) return { ok: false, error: "Please log in" };
  const parsed = updateCartSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  // Ownership: the item must belong to this user.
  const item = await db.cartItem.findFirst({ where: { id: parsed.data.cartItemId, userId: user.id }, include: { variant: true } });
  if (!item) return { ok: false, error: "Cart item not found" };
  if (parsed.data.quantity > item.variant.stock) return { ok: false, error: `Only ${item.variant.stock} in stock` };
  await db.cartItem.update({ where: { id: item.id }, data: { quantity: parsed.data.quantity } });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function removeCartItem(input: { cartItemId: string }): Promise<ActionResult> {
  const user = await userOrNull();
  if (!user) return { ok: false, error: "Please log in" };
  const id = uuid.safeParse(input.cartItemId);
  if (!id.success) return { ok: false, error: "Cart item not found" };
  await db.cartItem.deleteMany({ where: { id: id.data, userId: user.id } });
  revalidatePath("/", "layout");
  return { ok: true };
}
