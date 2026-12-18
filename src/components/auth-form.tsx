"use client";
import { useActionState } from "react";
import Link from "next/link";
import { login, signup, type FormState } from "@/actions/auth";

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(mode === "login" ? login : signup, undefined);
  const err = (k: string) => state?.fieldErrors?.[k];
  const field = (name: string, label: string, type = "text", auto?: string) => (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">{label}</label>
      <input id={name} name={name} type={type} required defaultValue={type === "password" ? undefined : state?.values?.[name]} autoComplete={auto} aria-invalid={!!err(name)} aria-describedby={err(name) ? `${name}-err` : undefined}
        className="w-full rounded-control border border-line-200 bg-surface px-3 py-2" />
      {err(name) && <p id={`${name}-err`} className="mt-1 text-sm text-danger-600">{err(name)}</p>}
    </div>
  );
  return (
    <div className="mx-auto grid w-full max-w-3xl overflow-hidden rounded-card border border-line-200 shadow-card md:grid-cols-[1fr_1.1fr]">
    <aside aria-hidden className="hidden flex-col items-center justify-center gap-3 bg-topbar p-8 text-center text-white md:flex">
      <span className="text-6xl">🐾</span>
      <p className="text-xl font-bold">PawPantry</p>
      <p className="text-sm text-white/80">{mode === "login" ? "Log in to see what suits your pet." : "Add your pet and see what is good for them."}</p>
    </aside>
    <form action={action} className="w-full space-y-4 bg-surface p-6">
      <h1 className="text-2xl font-bold">{mode === "login" ? "Log in" : "Create your account"}</h1>
      {mode === "signup" && field("name", "Name", "text", "name")}
      {field("email", "Email", "email", "email")}
      {field("password", "Password", "password", mode === "login" ? "current-password" : "new-password")}
      {mode === "signup" && <p className="text-sm text-ink-600">At least 8 characters.</p>}
      {mode === "login" && <input type="hidden" name="next" value={next ?? "/"} />}
      {state?.error && <p role="alert" className="text-sm text-danger-600">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700 disabled:opacity-60">
        {pending ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
      </button>
      <p className="text-sm text-ink-600">
        {mode === "login" ? <>New here? <Link className="text-brand-600 underline" href="/signup">Create an account</Link></> : <>Already registered? <Link className="text-brand-600 underline" href="/login">Log in</Link></>}
      </p>
    </form>
    </div>
  );
}
