import Link from "next/link";
import { requireUserPage } from "@/lib/guards";
import { loadCart } from "@/lib/cart-summary";
import { formatPaise } from "@/lib/money";
import { discountHint, SUBSCRIPTION_PCT } from "@/lib/pricing";
import { CartLineControls } from "@/components/cart-line";

export default async function CartPage() {
  const user = await requireUserPage("/cart");
  const { items, birthdayPets, priced } = await loadCart(user.id);
  if (items.length === 0) {
    return (
      <div className="rounded-card border border-line-200 bg-surface p-10 text-center">
        <ol aria-label="Steps" className="flex gap-2 text-sm text-ink-600"><li className="font-bold text-brand-700">1 Cart</li><li>›</li><li>2 Checkout</li><li>›</li><li>3 Done</li></ol>
      <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <Link href="/products" className="mt-4 inline-block rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700">Shop products</Link>
      </div>
    );
  }
  const hint = discountHint(priced, items.some((i) => i.isSubscription));
  const short = items.some((i) => i.quantity > i.variant.stock);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Your cart ({items.length} {items.length === 1 ? "item" : "items"})</h1>
      {birthdayPets.length > 0 && <p className="rounded-card bg-blue-50 p-3 text-sm text-info-600">🎂 Birthday month for {birthdayPets.join(", ")}! 10% off is applied automatically.</p>}
      <ul className="divide-y divide-line-200 rounded-card border border-line-200 bg-surface">
        {items.map((i, idx) => {
          const l = priced.lines[idx];
          return (
            <li key={i.id} className="flex flex-wrap items-center gap-4 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={i.variant.product.imageUrl} alt="" className="h-16 w-16 rounded-control object-cover" />
              <div className="min-w-48 flex-1">
                <Link href={`/products/${i.variant.productId}`} className="font-medium hover:underline">{i.variant.product.name}</Link>
                <p className="text-sm text-ink-600">{i.variant.label} · {formatPaise(i.variant.pricePaise)} each{i.isSubscription ? " · repeats monthly" : ""}</p>
                {l.pct > 0 && <p className="text-sm text-info-600">{l.pct}% off</p>}
                {i.quantity > i.variant.stock && <p className="text-sm text-danger-600">Only {i.variant.stock} in stock. Lower the quantity to continue.</p>}
              </div>
              <CartLineControls id={i.id} quantity={i.quantity} stock={i.variant.stock} />
              <p className="w-24 text-right font-bold">{formatPaise(l.net)}</p>
            </li>
          );
        })}
      </ul>
      <div className="ml-auto max-w-sm space-y-1 rounded-card border border-line-200 bg-surface p-4">
        <p className="flex justify-between"><span>Subtotal</span><span>{formatPaise(priced.subtotal)}</span></p>
        {priced.discount > 0 && <p className="flex justify-between text-info-600"><span>Discount</span><span>− {formatPaise(priced.discount)}</span></p>}
        {hint && (
          <p data-testid="discount-hint" className="rounded-control bg-good-50 p-2 text-sm text-good-600">
            {hint.kind === "saving" ? `You are saving ${formatPaise(hint.savedPaise)} on this order.` : `Tip: tick "Repeat every month" on an item to save ${SUBSCRIPTION_PCT}% on it.`}
          </p>
        )}
        <p className="flex justify-between border-t border-line-200 pt-2 text-lg font-bold"><span>Total</span><span>{formatPaise(priced.total)}</span></p>
        {short ? <p className="pt-2 text-sm text-danger-600">Fix the quantities above to check out.</p>
          : <Link href="/checkout" className="mt-2 block rounded-control bg-brand-600 px-4 py-2 text-center font-medium text-white hover:bg-brand-700">Continue to checkout</Link>}
      </div>
    </div>
  );
}
