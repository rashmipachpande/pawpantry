"use server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { userOrNull } from "@/lib/guards";
import { petSchema, uuid } from "@/lib/validation/shop";
import type { FormState } from "./auth";
import { echo } from "@/lib/form-values";
import { SELECTED_PET_COOKIE } from "@/lib/selected-pet";

export async function savePet(_: FormState, form: FormData): Promise<FormState> {
  const user = await userOrNull();
  if (!user) redirect("/login?next=/pets");
  const parsed = petSchema.safeParse({
    id: form.get("id") || undefined,
    name: form.get("name"),
    petType: form.get("petType"),
    birthDate: form.get("birthDate"),
    weightKg: form.get("weightKg") ?? undefined,
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { fieldErrors, values: echo(form, ["name", "petType", "birthDate", "weightKg"]) };
  }
  const { id, name, petType, birthDate, weightKg } = parsed.data;
  const data = { name, petType, birthDate: new Date(birthDate), weightKg: weightKg ?? null };
  if (id) {
    // Ownership check: only update a pet that belongs to this user.
    const res = await db.pet.updateMany({ where: { id, userId: user.id }, data });
    if (res.count === 0) return { error: "Pet not found", values: echo(form, ["name", "petType", "birthDate", "weightKg"]) };
  } else {
    await db.pet.create({ data: { ...data, userId: user.id } });
  }
  revalidatePath("/", "layout");
  redirect("/pets");
}

export async function deletePet(form: FormData) {
  const user = await userOrNull();
  if (!user) redirect("/login?next=/pets");
  const id = uuid.safeParse(form.get("petId"));
  if (id.success) await db.pet.deleteMany({ where: { id: id.data, userId: user.id } });
  revalidatePath("/", "layout");
}

/** Header pet switcher: remember which of the user's own pets is selected. Foreign or invalid ids are ignored. */
export async function selectPet(form: FormData) {
  const user = await userOrNull();
  if (!user) redirect("/login");
  const id = uuid.safeParse(form.get("petId"));
  if (!id.success) return;
  const pet = await db.pet.findFirst({ where: { id: id.data, userId: user.id }, select: { id: true } });
  if (!pet) return;
  (await cookies()).set(SELECTED_PET_COOKIE, pet.id, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  revalidatePath("/", "layout");
}
