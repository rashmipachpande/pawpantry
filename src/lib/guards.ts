import { cache } from "react";
import { redirect, notFound } from "next/navigation";
import { db } from "./db";
import { readSessionUserId } from "./session";

export const getCurrentUser = cache(async () => {
  const id = await readSessionUserId();
  if (!id) return null;
  return db.user.findUnique({ where: { id }, select: { id: true, name: true, email: true, role: true } });
});

/** For pages: redirects logged-out visitors to /login, remembering where they were going. */
export async function requireUserPage(next: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

/** For pages under /admin: non-admins get "not found" (nothing leaks). */
export async function requireAdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") notFound();
  return user;
}

export type ActionResult<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

/** For server actions: returns the user, or null (caller returns an error result). */
export async function userOrNull() {
  return getCurrentUser();
}
export async function adminOrNull() {
  const u = await getCurrentUser();
  return u && u.role === "admin" ? u : null;
}
