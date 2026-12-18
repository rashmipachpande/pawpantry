"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { userOrNull } from "@/lib/guards";
import { checkoutSchema, uuid } from "@/lib/validation/shop";
import { currentMonthIST, nowIST, addOneMonth } from "@/lib/dates";
import { priceOrder } from "@/lib/pricing";
import type { FormState } from "./auth";
import { echo } from "@/lib/form-values";

class OrderError extends Error {}

/** Place order: one transaction (docs/design/09-place-order.md). Any failure rolls everything back. */
export async function placeOrder(_: FormState, form: FormData): Promise<FormState> {
  const user = await userOrNull();
  if (!user) redirect("/login?next=/checkout");

  // Browser-sent prices are never read: only address and payment fields are parsed.
  const parsed = checkoutSchema.safeParse(Object.fromEntries(["shipName", "phone", "addressLine", "city", "pincode", "paymentMethod"].map((k) => [k, form.get(k)])));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { fieldErrors, values: echo(form, ["shipName", "phone", "addressLine", "city", "pincode", "paymentMethod"]) };
  }
  const f = parsed.data;

  let orderId: string;
  try {
    orderId = await db.$transaction(async (tx) => {
      const cart = await tx.cartItem.findMany({ where: { userId: user.id }, include: { variant: { include: { product: true } } }, orderBy: { id: "asc" } });
      if (cart.length === 0) throw new OrderError("Your cart is empty");

      for (const c of cart) {
        const name = `${c.variant.product.name} (${c.variant.label})`;
        if (!c.variant.product.isActive) throw new OrderError(`${name} is no longer available`);
        if (c.quantity > c.variant.stock) throw new OrderError(`Not enough stock for ${name}: only ${c.variant.stock} left`);
      }

      const pets = await tx.pet.findMany({ where: { userId: user.id }, select: { birthDate: true } });
      const month = currentMonthIST();
      const birthday = pets.some((p) => p.birthDate.getUTCMonth() === month);
      const priced = priceOrder(cart.map((c) => ({ unitPricePaise: c.variant.pricePaise, quantity: c.quantity, isSubscription: c.isSubscription })), birthday);

      const order = await tx.order.create({
        data: {
          userId: user.id, subtotalPaise: priced.subtotal, discountPaise: priced.discount, totalPaise: priced.total,
          shipName: f.shipName, phone: f.phone, addressLine: f.addressLine, city: f.city, pincode: f.pincode, paymentMethod: f.paymentMethod,
          items: {
            create: cart.map((c, i) => ({
              variantId: c.variantId, productName: c.variant.product.name, variantLabel: c.variant.label,
              unitPricePaise: c.variant.pricePaise, quantity: c.quantity, discountPct: priced.lines[i].pct,
            })),
          },
        },
      });

      // Guarded stock update: only succeeds while stock >= quantity, so the last unit cannot be sold twice.
      for (const c of cart) {
        const r = await tx.productVariant.updateMany({ where: { id: c.variantId, stock: { gte: c.quantity } }, data: { stock: { decrement: c.quantity } } });
        if (r.count === 0) throw new OrderError(`${c.variant.product.name} (${c.variant.label}) just sold out`);
      }

      const t = nowIST();
      const today = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()));
      for (const c of cart.filter((x) => x.isSubscription)) {
        await tx.subscription.create({ data: { userId: user.id, variantId: c.variantId, quantity: c.quantity, discountPct: 5, nextDate: addOneMonth(today) } });
      }

      await tx.cartItem.deleteMany({ where: { userId: user.id } });
      return order.id;
    });
  } catch (e) {
    const values = echo(form, ["shipName", "phone", "addressLine", "city", "pincode", "paymentMethod"]);
    if (e instanceof OrderError) return { error: e.message, values };
    console.error("placeOrder failed", e instanceof Error ? e.message : e);
    return { error: "We could not place your order. Please try again.", values };
  }
  revalidatePath("/", "layout");
  redirect(`/checkout/success?order=${orderId}`);
}

/** Extra 9: put the packs of an earlier order back in the cart, using the same stock rules as add-to-cart. */
export async function reorder(orderId: string): Promise<{ ok: true; data: { added: number; skipped: string[] } } | { ok: false; error: string }> {
  const user = await userOrNull();
  if (!user) return { ok: false, error: "Please log in" };
  if (!uuid.safeParse(orderId).success) return { ok: false, error: "Invalid order" };
  // Order is read by order id AND user id: someone else's order looks like a missing one.
  const order = await db.order.findFirst({ where: { id: orderId, userId: user.id }, include: { items: true } });
  if (!order) return { ok: false, error: "Order not found" };
  let added = 0;
  const skipped: string[] = [];
  for (const it of order.items) {
    const v = await db.productVariant.findUnique({ where: { id: it.variantId }, include: { product: { select: { isActive: true } } } });
    if (!v || !v.product.isActive || v.stock === 0) { skipped.push(`${it.productName} (${it.variantLabel})`); continue; }
    const existing = await db.cartItem.findUnique({ where: { userId_variantId_isSubscription: { userId: user.id, variantId: v.id, isSubscription: false } } });
    const have = existing?.quantity ?? 0;
    const qty = Math.min(it.quantity, v.stock - have);
    if (qty <= 0) { skipped.push(`${it.productName} (${it.variantLabel})`); continue; }
    await db.cartItem.upsert({
      where: { userId_variantId_isSubscription: { userId: user.id, variantId: v.id, isSubscription: false } },
      update: { quantity: have + qty },
      create: { userId: user.id, variantId: v.id, quantity: qty, isSubscription: false },
    });
    added += 1;
  }
  revalidatePath("/", "layout");
  return { ok: true, data: { added, skipped } };
}
