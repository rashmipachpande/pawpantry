"use client";
import { useTransition } from "react";
import { advanceOrderStatus } from "@/actions/admin";
import { useToast } from "./toast";
import { nextStatus } from "@/lib/order-status";

export function AdvanceStatusButton({ orderId, status }: { orderId: string; status: string }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  const next = nextStatus(status);
  if (!next) return <span className="text-ink-600">Shipped ✓</span>;
  return (
    <button disabled={pending} data-testid="advance-status" onClick={() => start(async () => {
      const r = await advanceOrderStatus(orderId);
      toast(r.ok ? "success" : "error", r.ok ? `Marked ${r.data.status}` : r.error);
    })} className="rounded-control border border-brand-600 px-3 py-1 text-sm font-medium text-brand-700 hover:bg-brand-50 disabled:opacity-60">
      {pending ? "Saving..." : `Mark ${next}`}
    </button>
  );
}
