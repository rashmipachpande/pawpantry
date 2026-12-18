"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateCartItem, removeCartItem } from "@/actions/cart";
import { useToast } from "./toast";

export function CartLineControls({ id, quantity, stock }: { id: string; quantity: number; stock: number }) {
  const [qty, setQty] = useState(quantity);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, undo?: () => void) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) { toast("error", r.error ?? "Something went wrong"); undo?.(); }
      router.refresh();
    });
  const change = (n: number) => { const prev = qty; setQty(n); run(() => updateCartItem({ cartItemId: id, quantity: n }), () => setQty(prev)); };
  return (
    <div className="flex items-center gap-2">
      <button aria-label="Decrease" disabled={pending || qty <= 1} className="h-8 w-8 rounded-control border border-line-200 disabled:opacity-40" onClick={() => change(qty - 1)}>−</button>
      <span className="w-6 text-center" aria-live="polite">{qty}</span>
      <button aria-label="Increase" disabled={pending || qty >= stock} className="h-8 w-8 rounded-control border border-line-200 disabled:opacity-40" onClick={() => change(qty + 1)}>+</button>
      <button disabled={pending} className="ml-2 text-sm text-danger-600 underline" onClick={() => run(() => removeCartItem({ cartItemId: id }))}>Remove</button>
    </div>
  );
}
