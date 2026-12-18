"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { adminOrNull } from "@/lib/guards";
import { productSchema } from "@/lib/validation/admin";
import { uuid } from "@/lib/validation/shop";
import { addOneMonth, currentMonthIST, nowIST } from "@/lib/dates";
import { priceOrder } from "@/lib/pricing";
import type { FormState } from "./auth";
import { echo } from "@/lib/form-values";
import { nextStatus } from "@/lib/order-status";

export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  // Role is re-checked here: hiding the admin pages is never enough.
  const admin = await adminOrNull();
  if (!admin) return { error: "Not allowed" };

  const ids = form.getAll("vId"), labels = form.getAll("vLabel"), prices = form.getAll("vPrice"), stocks = form.getAll("vStock");
  const parsed = productSchema.safeParse({
    id: form.get("id") || undefined,
    name: form.get("name"), description: form.get("description"),
    petType: form.get("petType"), lifeStage: form.get("lifeStage"), category: form.get("category"),
    imageUrl: form.get("imageUrl"), isActive: form.get("isActive") === "on",
    variants: labels.map((l, i) => ({ id: ids[i] || undefined, label: l, price: prices[i], stock: stocks[i] })),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { fieldErrors, error: Object.keys(fieldErrors).length ? "Please fix the highlighted fields" : undefined, values: { ...echo(form, ["name", "description", "petType", "lifeStage", "category", "imageUrl"]), isActive: form.get("isActive") === "on" ? "on" : "" } };
  }
  const { id, variants, ...p } = parsed.data;
  const base = { name: p.name, description: p.description, petType: p.petType, lifeStage: p.lifeStage, category: p.category, imageUrl: p.imageUrl, isActive: p.isActive };
  try {
    if (id) {
      await db.$transaction(async (tx) => {
        await tx.product.update({ where: { id }, data: base });
        for (const v of variants) {
          const data = { label: v.label, pricePaise: Math.round(v.price * 100), stock: v.stock };
          if (v.id) await tx.productVariant.updateMany({ where: { id: v.id, productId: id }, data });
          else await tx.productVariant.create({ data: { ...data, productId: id } });
        }
      });
    } else {
      await db.product.create({ data: { ...base, variants: { create: variants.map((v) => ({ label: v.label, pricePaise: Math.round(v.price * 100), stock: v.stock })) } } });
    }
  } catch (e) {
    if (typeof e === "object" && e && "code" in e && e.code === "P2002") return { error: "A product or pack with that name already exists" };
    console.error("saveProduct failed", e instanceof Error ? e.message : e);
    return { error: "Could not save the product" };
  }
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function setProductActive(form: FormData) {
  if (!(await adminOrNull())) return;
  const id = uuid.safeParse(form.get("productId"));
  if (!id.success) return;
  await db.product.update({ where: { id: id.data }, data: { isActive: form.get("active") === "1" } });
  revalidatePath("/", "layout");
}

export type RenewalState = { message?: string } | undefined;

/** Creates renewal orders for due subscriptions (demo: optionally treat all active ones as due). */
export async function runDueRenewals(_: RenewalState, form: FormData): Promise<RenewalState> {
  if (!(await adminOrNull())) return { message: "Not allowed" };
  const all = form.get("all") === "on";
  const t = nowIST();
  const today = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()));
  const subs = await db.subscription.findMany({ where: { status: "active", ...(all ? {} : { nextDate: { lte: today } }) }, include: { variant: { include: { product: true } } } });
  let created = 0;
  const skipped: string[] = [];
  for (const s of subs) {
    try {
      await db.$transaction(async (tx) => {
        const last = await tx.order.findFirst({ where: { userId: s.userId }, orderBy: { createdAt: "desc" } }); // reuse latest address
        if (!last) throw new Error("no address");
        const pets = await tx.pet.findMany({ where: { userId: s.userId }, select: { birthDate: true } });
        const birthday = pets.some((p) => p.birthDate.getUTCMonth() === currentMonthIST());
        const priced = priceOrder([{ unitPricePaise: s.variant.pricePaise, quantity: s.quantity, isSubscription: true }], birthday);
        const r = await tx.productVariant.updateMany({ where: { id: s.variantId, stock: { gte: s.quantity } }, data: { stock: { decrement: s.quantity } } });
        if (r.count === 0) throw new Error("out of stock");
        await tx.order.create({
          data: {
            userId: s.userId, subtotalPaise: priced.subtotal, discountPaise: priced.discount, totalPaise: priced.total,
            shipName: last.shipName, phone: last.phone, addressLine: last.addressLine, city: last.city, pincode: last.pincode, paymentMethod: last.paymentMethod,
            items: { create: [{ variantId: s.variantId, productName: s.variant.product.name, variantLabel: s.variant.label, unitPricePaise: s.variant.pricePaise, quantity: s.quantity, discountPct: priced.lines[0].pct }] },
          },
        });
        await tx.subscription.update({ where: { id: s.id }, data: { nextDate: addOneMonth(s.nextDate > today ? s.nextDate : today) } });
      });
      created++;
    } catch (e) {
      skipped.push(`${s.variant.product.name} (${e instanceof Error ? e.message : "error"})`);
    }
  }
  revalidatePath("/admin/orders");
  return { message: `${created} renewal order${created === 1 ? "" : "s"} created.${skipped.length ? ` Skipped: ${skipped.join("; ")}.` : ""}${subs.length === 0 ? " No subscriptions were due." : ""}` };
}

/** Extra 10: admin moves an order one step forward (placed > packed > shipped). Never skips, never goes back. */
export async function advanceOrderStatus(orderId: string): Promise<{ ok: true; data: { status: string } } | { ok: false; error: string }> {
  const admin = await adminOrNull();
  if (!admin) return { ok: false, error: "Not allowed" };
  if (!uuid.safeParse(orderId).success) return { ok: false, error: "Invalid order" };
  const order = await db.order.findUnique({ where: { id: orderId }, select: { status: true } });
  if (!order) return { ok: false, error: "Order not found" };
  const next = nextStatus(order.status);
  if (!next) return { ok: false, error: "This order is already shipped" };
  // Guarded update: only moves if the status is still what we just read.
  const r = await db.order.updateMany({ where: { id: orderId, status: order.status }, data: { status: next, statusUpdatedAt: new Date() } });
  if (r.count === 0) return { ok: false, error: "The order changed. Please refresh." };
  revalidatePath("/admin/orders");
  revalidatePath("/orders", "layout");
  return { ok: true, data: { status: next } };
}
