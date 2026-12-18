"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { userOrNull, type ActionResult } from "@/lib/guards";
import { uuid } from "@/lib/validation/shop";
import { refreshReviewSummary } from "@/lib/ai/review-summary";

const reviewSchema = z.object({
  productId: uuid,
  rating: z.coerce.number().int().min(1, "Choose a rating from 1 to 5").max(5, "Choose a rating from 1 to 5"),
  body: z.string().trim().min(3, "Write a few words about the product").max(1000, "Keep the review under 1000 characters"),
});

export async function saveReview(input: { productId: string; rating: number; body: string }): Promise<ActionResult> {
  const user = await userOrNull();
  if (!user) return { ok: false, error: "Please log in to write a review" };
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const { productId, rating, body } = parsed.data;

  // Only buyers: the user must have this product in one of their own orders.
  const bought = await db.orderItem.findFirst({ where: { order: { userId: user.id }, variant: { productId } }, select: { id: true } });
  if (!bought) return { ok: false, error: "Only customers who bought this product can review it" };

  await db.review.upsert({
    where: { userId_productId: { userId: user.id, productId } },
    update: { rating, body },
    create: { userId: user.id, productId, rating, body },
  });
  await refreshReviewSummary(productId); // never throws; keeps the old summary on failure
  revalidatePath(`/products/${productId}`);
  return { ok: true };
}
