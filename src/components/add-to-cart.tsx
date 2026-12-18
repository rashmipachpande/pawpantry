"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { addToCart } from "@/actions/cart";
import { formatPaise } from "@/lib/money";
import { useToast } from "./toast";

type V = { id: string; label: string; pricePaise: number; stock: number };

export function AddToCart({ variants, loggedIn, loginNext }: { variants: V[]; loggedIn: boolean; loginNext: string }) {
  const firstInStock = variants.find((v) => v.stock > 0) ?? variants[0];
  const [sel, setSel] = useState(firstInStock.id);
  const [qty, setQty] = useState(1);
  const [sub, setSub] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();
  const v = variants.find((x) => x.id === sel)!;
  const price = sub ? Math.round(v.pricePaise * 0.95) : v.pricePaise;
  const out = v.stock === 0;

  function submit() {
    start(async () => {
      const r = await addToCart({ variantId: v.id, quantity: qty, isSubscription: sub });
      toast(r.ok ? "success" : "error", r.ok ? "Added to cart" : r.error);
    });
  }

  return (
    <div className="space-y-4">
      {variants.length > 1 && (
        <fieldset>
          <legend className="mb-1 text-sm font-medium">Pack size</legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((x) => (
              <button key={x.id} type="button" disabled={x.stock === 0} aria-pressed={x.id === sel}
                onClick={() => { setSel(x.id); setQty(1); }}
                className={`rounded-control border px-3 py-2 text-sm ${x.id === sel ? "border-brand-600 bg-brand-50 font-medium" : "border-line-200 bg-surface"} ${x.stock === 0 ? "cursor-not-allowed text-ink-600 line-through opacity-60" : ""}`}>
                {x.label} · {formatPaise(x.pricePaise)}{x.stock === 0 ? " (out of stock)" : ""}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <div className="flex items-baseline gap-3">
        <span className="text-2xl font-bold">{formatPaise(price)}</span>
        {sub && <span className="text-sm text-ink-600 line-through">{formatPaise(v.pricePaise)}</span>}
        <span className={`text-sm ${out ? "text-danger-600" : v.stock <= 5 ? "text-warn-600" : "text-good-600"}`}>
          {out ? "Out of stock · back soon" : v.stock <= 5 ? `Low stock · only ${v.stock} left` : "In stock"}
        </span>
      </div>
      {!out && (
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Quantity</span>
          <button type="button" aria-label="Decrease" className="h-9 w-9 rounded-control border border-line-200" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
          <span aria-live="polite" className="w-8 text-center">{qty}</span>
          <button type="button" aria-label="Increase" disabled={qty >= v.stock} className="h-9 w-9 rounded-control border border-line-200 disabled:opacity-40" onClick={() => setQty((q) => Math.min(v.stock, q + 1))}>+</button>
        </div>
      )}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={sub} onChange={(e) => setSub(e.target.checked)} /> Repeat every month and save 5%
      </label>
      {loggedIn ? (
        <button onClick={submit} disabled={out || pending} className="w-full rounded-control bg-brand-600 px-4 py-3 font-medium text-white hover:bg-brand-700 disabled:opacity-50 sm:w-auto">
          {pending ? "Adding..." : "Add to cart"}
        </button>
      ) : (
        <Link href={`/login?next=${encodeURIComponent(loginNext)}`} className="inline-block rounded-control bg-brand-600 px-4 py-3 font-medium text-white hover:bg-brand-700">Log in to add to cart</Link>
      )}
    </div>
  );
}
