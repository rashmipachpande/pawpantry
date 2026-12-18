"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { userOrNull } from "@/lib/guards";
import { uuid } from "@/lib/validation/shop";

export async function cancelSubscription(form: FormData) {
  const user = await userOrNull();
  if (!user) return;
  const id = uuid.safeParse(form.get("subscriptionId"));
  if (!id.success) return;
  // Owner only: matched by id and user id.
  await db.subscription.updateMany({ where: { id: id.data, userId: user.id, status: "active" }, data: { status: "cancelled" } });
  revalidatePath("/account");
}
