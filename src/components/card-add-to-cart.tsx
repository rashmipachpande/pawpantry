"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addToCart } from "@/actions/cart";
import { formatPaise } from "@/lib/money";
import { useToast } from "./toast";

export type CardVariant = { id: string; label: string; pricePaise: number; stock: number };

/** Pack picker, − quantity + and Add to cart under a product card. Same server action and stock rules as the product page. */
export function CardAddToCart({ name, variants, loggedIn }: { name: string; variants: CardVariant[]; loggedIn: boolean }) {
  const inStock = variants.filter((v) => v.stock > 0);
  const [sel, setSel] = useState(inStock[0]?.id ?? "");
  const [qty, setQty] = useState(1);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const v = variants.find((x) => x.id === sel);
  if (!v) return <p className="px-3 pb-3 text-sm font-medium text-danger-600">Out of stock · back soon</p>;
  function add() {
    if (!loggedIn) { router.push(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`); return; }
    start(async () => {
      const r = await addToCart({ variantId: v!.id, quantity: qty, isSubscription: false });
      toast(r.ok ? "success" : "error", r.ok ? `Added ${name} to cart` : r.error);
      if (r.ok) setQty(1);
    });
  }
  return (
    <div className="space-y-2 px-3 pb-3" data-testid="card-cart">
      {inStock.length > 1 && (
        <select aria-label={`Pack size for ${name}`} value={sel} onChange={(e) => { setSel(e.target.value); setQty(1); }} className="w-full rounded-control border border-line-200 bg-surface px-2 py-1 text-sm">
          {inStock.map((x) => <option key={x.id} value={x.id}>{x.label} · {formatPaise(x.pricePaise)}</option>)}
        </select>
      )}
      <div className="flex items-center gap-2">
        <button type="button" aria-label={`Decrease quantity of ${name}`} disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-8 w-8 rounded-control border border-line-200 disabled:opacity-40">−</button>
        <span aria-live="polite" className="w-6 text-center text-sm">{qty}</span>
        <button type="button" aria-label={`Increase quantity of ${name}`} disabled={qty >= v.stock} onClick={() => setQty((q) => Math.min(v.stock, q + 1))} className="h-8 w-8 rounded-control border border-line-200 disabled:opacity-40">+</button>
        <button type="button" disabled={pending} data-testid="card-add" aria-label={`Add ${name} to cart`} onClick={add} className="ml-auto rounded-control bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60">{pending ? "Adding..." : "Add to cart"}</button>
      </div>
    </div>
  );
}
