import { ORDER_STEPS } from "@/lib/order-status";

export function OrderTimeline({ status }: { status: string }) {
  const at = ORDER_STEPS.indexOf(status as (typeof ORDER_STEPS)[number]);
  return (
    <ol data-testid="order-timeline" aria-label="Order progress" className="flex items-center gap-2 text-sm">
      {ORDER_STEPS.map((s, i) => (
        <li key={s} aria-current={i === at ? "step" : undefined} className="flex items-center gap-2">
          <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${i <= at ? "bg-brand-600 text-white" : "bg-brand-100 text-ink-600"}`}>{i <= at ? "✓" : i + 1}</span>
          <span className={`capitalize ${i <= at ? "font-medium" : "text-ink-600"}`}>{s}</span>
          {i < ORDER_STEPS.length - 1 && <span aria-hidden className={`h-0.5 w-8 ${i < at ? "bg-brand-600" : "bg-line-200"}`} />}
        </li>
      ))}
    </ol>
  );
}
