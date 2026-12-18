"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, clearSession } from "@/lib/session";
import { signupSchema, loginSchema } from "@/lib/validation/auth";

export type FormState = { error?: string; fieldErrors?: Record<string, string> } | undefined;

// Only allow same-site relative paths after login.
const safeNext = (v: FormDataEntryValue | null) => {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/";
};

export async function signup(_: FormState, form: FormData): Promise<FormState> {
  const parsed = signupSchema.safeParse({ name: form.get("name"), email: form.get("email"), password: form.get("password") });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { fieldErrors };
  }
  const { name, email, password } = parsed.data;
  if (await db.user.findUnique({ where: { email } })) return { fieldErrors: { email: "An account with this email already exists" } };
  // Role is never taken from the form: new accounts are always "user".
  const user = await db.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 10), role: "user" } }).catch(() => null);
  if (!user) return { fieldErrors: { email: "An account with this email already exists" } };
  await createSession(user.id);
  redirect("/pets?welcome=1");
}

const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: form.get("email"), password: form.get("password") });
  const generic = { error: "Incorrect email or password" };
  if (!parsed.success) return generic;
  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  // Compare even when the user is missing so both failures behave the same.
  const ok = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) return generic;
  await createSession(user.id);
  redirect(safeNext(form.get("next")));
}

export async function logout() {
  await clearSession();
  redirect("/");
}
