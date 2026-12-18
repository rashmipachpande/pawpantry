"use client";
import { useActionState } from "react";
import Link from "next/link";
import { savePet } from "@/actions/pets";
import type { FormState } from "@/actions/auth";

type Pet = { id: string; name: string; petType: string; birthDate: string; weightKg: string | null };

export function PetForm({ pet }: { pet?: Pet }) {
  const [state, action, pending] = useActionState<FormState, FormData>(savePet, undefined);
  const err = (k: string) => state?.fieldErrors?.[k];
  const val = (k: string, d?: string | null) => state?.values?.[k] ?? d ?? "";
  const input = "w-full rounded-control border border-line-200 bg-surface px-3 py-2";
  const E = (k: string) => err(k) && <p className="mt-1 text-sm text-danger-600">{err(k)}</p>;
  return (
    <form action={action} className="space-y-3 rounded-card border border-line-200 bg-surface p-4 shadow-card">
      <h2 className="text-lg font-bold">{pet ? `Edit ${pet.name}` : "Add a pet"}</h2>
      {pet && <input type="hidden" name="id" value={pet.id} />}
      <div><label htmlFor="name" className="mb-1 block text-sm font-medium">Name</label><input id="name" name="name" required defaultValue={val("name", pet?.name)} className={input} />{E("name")}</div>
      <div><label htmlFor="petType" className="mb-1 block text-sm font-medium">Type</label>
        <select id="petType" name="petType" required defaultValue={val("petType", pet?.petType)} className={input}>
          <option value="" disabled>Choose...</option><option value="dog">Dog</option><option value="cat">Cat</option><option value="bird">Bird</option><option value="fish">Fish</option>
        </select>{E("petType")}</div>
      <div><label htmlFor="birthDate" className="mb-1 block text-sm font-medium">Date of birth</label><input id="birthDate" name="birthDate" type="date" required defaultValue={val("birthDate", pet?.birthDate)} className={input} />{E("birthDate")}</div>
      <div><label htmlFor="weightKg" className="mb-1 block text-sm font-medium">Weight in kg (optional)</label><input id="weightKg" name="weightKg" type="number" step="0.1" min="0" defaultValue={val("weightKg", pet?.weightKg)} className={input} />{E("weightKg")}</div>
      {state?.error && <p role="alert" className="text-sm text-danger-600">{state.error}</p>}
      <div className="flex gap-2">
        <button disabled={pending} className="rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700 disabled:opacity-60">{pending ? "Saving..." : "Save pet"}</button>
        {pet && <Link href="/pets" className="rounded-control border border-line-200 px-4 py-2">Cancel</Link>}
      </div>
    </form>
  );
}
