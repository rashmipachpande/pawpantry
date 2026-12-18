"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { reorder } from "@/actions/orders";
import { useToast } from "./toast";

export function ReorderButton({ orderId }: { orderId: string }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  return (
    <button disabled={pending} data-testid="reorder" onClick={() => start(async () => {
      const r = await reorder(orderId);
      if (!r.ok) { toast("error", r.error); return; }
      const { added, skipped } = r.data;
      toast(added > 0 ? "success" : "error", `${added} item${added === 1 ? "" : "s"} added to your cart.${skipped.length ? ` Skipped (sold out or unavailable): ${skipped.join(", ")}.` : ""}`);
      if (added > 0) router.push("/cart");
    })} className="rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700 disabled:opacity-60">
      {pending ? "Adding..." : "Order again"}
    </button>
  );
}
