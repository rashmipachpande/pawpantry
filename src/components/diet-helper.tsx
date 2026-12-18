"use client";
import { useState, useTransition } from "react";
import { generateDietPlan, type DietRow } from "@/actions/diet";
import { addToCart } from "@/actions/cart";
import { formatPaise } from "@/lib/money";
import { useToast } from "./toast";

export function DietHelper({ petId, petName }: { petId: string; petName: string }) {
  const [rows, setRows] = useState<DietRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <div className="space-y-4">
      <button disabled={pending} className="rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700 disabled:opacity-60"
        onClick={() => start(async () => { setError(null); const r = await generateDietPlan({ petId }); if (r.ok) setRows(r.data ?? []); else { setRows(null); setError(r.error); } })}>
        {pending ? "Preparing a plan..." : rows ? "Generate again" : `Generate plan for ${petName}`}
      </button>
      {error && <p role="alert" className="rounded-control bg-red-50 p-3 text-danger-600">{error}</p>}
      {rows && (
        <div className="overflow-x-auto rounded-card border border-line-200 bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-50"><tr><th className="p-3">Product</th><th className="p-3">Pack</th><th className="p-3">Grams per day</th><th className="p-3">Why</th><th className="p-3"></th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.variantId} className="border-t border-line-200">
                  <td className="p-3 font-medium">{r.name}</td><td className="p-3">{r.packLabel} · {formatPaise(r.pricePaise)}</td>
                  <td className="p-3">{r.gramsPerDay} g</td><td className="p-3">{r.reason}</td>
                  <td className="p-3"><button className="text-brand-600 underline" onClick={async () => { const a = await addToCart({ variantId: r.variantId, quantity: 1, isSubscription: false }); toast(a.ok ? "success" : "error", a.ok ? "Added to cart" : a.error); }}>Add to cart</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {(rows || error) && <p className="font-medium">Check with your vet.</p>}
      <p className="text-xs text-ink-600">Suggestions are AI-generated from PawPantry products and are not medical advice.</p>
    </div>
  );
}
