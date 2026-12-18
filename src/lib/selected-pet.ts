import { cache } from "react";
import { cookies } from "next/headers";
import { db } from "./db";

export const SELECTED_PET_COOKIE = "pp_pet";

/**
 * The user's pets and which one is "selected" for the whole site (header switcher, character, home banner).
 * The cookie only holds a pet id; it is checked against the user's own pets every time, so a forged value is ignored.
 * This only changes what is emphasised on screen. It never changes which products match or any price.
 */
export const getPetsAndSelected = cache(async (userId: string) => {
  const pets = await db.pet.findMany({ where: { userId }, orderBy: { name: "asc" } });
  const wanted = (await cookies()).get(SELECTED_PET_COOKIE)?.value;
  const selected = pets.find((p) => p.id === wanted) ?? pets[0] ?? null;
  return { pets, selected };
});
