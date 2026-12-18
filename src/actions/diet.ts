"use server";
import { db } from "@/lib/db";
import { userOrNull, type ActionResult } from "@/lib/guards";
import { uuid } from "@/lib/validation/shop";
import { ageInYears } from "@/lib/dates";
import { lifeStage } from "@/lib/life-stage";
import { dietPlan } from "@/lib/ai/diet-plan";

export type DietRow = { productId: string; name: string; packLabel: string; variantId: string; pricePaise: number; gramsPerDay: number; reason: string };

const lastCall = new Map<string, number>(); // simple per-user cooldown against bursts and free-tier limits

export async function generateDietPlan(input: { petId: string }): Promise<ActionResult<DietRow[]>> {
  const user = await userOrNull();
  if (!user) return { ok: false, error: "Please log in" };
  const id = uuid.safeParse(input.petId);
  if (!id.success) return { ok: false, error: "Pet not found" };
  const pet = await db.pet.findFirst({ where: { id: id.data, userId: user.id } }); // owner only
  if (!pet) return { ok: false, error: "Pet not found" };

  const now = Date.now();
  if (now - (lastCall.get(user.id) ?? 0) < 8000) return { ok: false, error: "Please wait a few seconds before trying again" };
  lastCall.set(user.id, now);

  const stage = lifeStage(pet.petType, pet.birthDate);
  const products = await db.product.findMany({
    where: { isActive: true, category: "food", petType: pet.petType, lifeStage: { in: [stage, "all"] }, variants: { some: { stock: { gt: 0 } } } },
    include: { variants: { where: { stock: { gt: 0 } } } },
    take: 12,
  });
  const fallback = { ok: false as const, error: "The diet helper is unavailable right now. Please try again later." };
  if (products.length === 0) return { ok: false, error: `We have no in-stock food for a ${stage} ${pet.petType} right now.` };

  const plan = await dietPlan(
    { type: pet.petType, ageYears: ageInYears(pet.birthDate), lifeStage: stage, weightKg: pet.weightKg ? Number(pet.weightKg) : null },
    products.map((p) => ({ productId: p.id, name: p.name, packs: p.variants.map((v) => v.label) })),
  );
  if (!plan) return fallback;

  const rows: DietRow[] = plan.map((i) => {
    const p = products.find((x) => x.id === i.productId)!;
    const v = p.variants.find((x) => x.label === i.variantLabel)!;
    return { productId: p.id, name: p.name, packLabel: v.label, variantId: v.id, pricePaise: v.pricePaise, gramsPerDay: i.gramsPerDay, reason: i.reason };
  });
  return { ok: true, data: rows };
}
