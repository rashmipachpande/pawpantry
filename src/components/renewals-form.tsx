"use client";
import { useActionState } from "react";
import { runDueRenewals, type RenewalState } from "@/actions/admin";

export function RenewalsForm() {
  const [state, action, pending] = useActionState<RenewalState, FormData>(runDueRenewals, undefined);
  return (
    <form action={action} className="flex flex-wrap items-center gap-3 rounded-card border border-line-200 bg-surface p-4">
      <button disabled={pending} className="rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700 disabled:opacity-60">{pending ? "Running..." : "Run due renewals"}</button>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="all" /> Demo: treat all active subscriptions as due</label>
      {state?.message && <p role="status" className="w-full text-sm text-ink-600">{state.message}</p>}
    </form>
  );
}
