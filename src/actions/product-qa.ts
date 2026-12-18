"use server";
import { z } from "zod";
import { db } from "@/lib/db";
import { userOrNull, type ActionResult } from "@/lib/guards";
import { uuid } from "@/lib/validation/shop";
import { askAboutProduct } from "@/lib/ai/product-qa";

const questionSchema = z.string().trim().min(3, "Ask a question of at least 3 characters").max(200, "Keep the question under 200 characters");
const cache = new Map<string, string>(); // short in-memory cache; resets on cold starts
const lastCall = new Map<string, number>();

export async function askProduct(input: { productId: string; question: string }): Promise<ActionResult<{ answer: string }>> {
  const user = await userOrNull();
  if (!user) return { ok: false, error: "Please log in to ask a question" };
  const id = uuid.safeParse(input.productId);
  const q = questionSchema.safeParse(input.question);
  if (!id.success) return { ok: false, error: "Product not found" };
  if (!q.success) return { ok: false, error: q.error.issues[0].message };

  const key = `${id.data}|${q.data.toLowerCase()}`;
  const hit = cache.get(key);
  if (hit) return { ok: true, data: { answer: hit } };

  const now = Date.now();
  if (now - (lastCall.get(user.id) ?? 0) < 5000) return { ok: false, error: "Please wait a few seconds before asking again" };
  lastCall.set(user.id, now);

  const p = await db.product.findFirst({ where: { id: id.data, isActive: true }, include: { variants: true } });
  if (!p) return { ok: false, error: "Product not found" };
  const summary = await db.reviewSummary.findUnique({ where: { productId: p.id }, select: { summary: true } });
  const answer = await askAboutProduct({ name: p.name, description: p.description, petType: p.petType, lifeStage: p.lifeStage, category: p.category, packs: p.variants.map((v) => v.label), reviewSummary: summary?.summary }, q.data);
  if (!answer) return { ok: false, error: "The assistant is unavailable right now. Please try again later." };
  if (cache.size > 200) cache.clear();
  cache.set(key, answer);
  return { ok: true, data: { answer } };
}
