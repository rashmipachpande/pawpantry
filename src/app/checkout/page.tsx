import { redirect } from "next/navigation";
import { requireUserPage } from "@/lib/guards";
import { loadCart } from "@/lib/cart-summary";
import { formatPaise } from "@/lib/money";
import { CheckoutForm } from "@/components/checkout-form";

export default async function CheckoutPage() {
  const user = await requireUserPage("/checkout");
  const { items, birthdayPets, priced } = await loadCart(user.id);
  if (items.length === 0) redirect("/cart");
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_360px]">
      <ol aria-label="Steps" className="flex gap-2 text-sm text-ink-600 md:col-span-2"><li>1 Cart</li><li>›</li><li className="font-bold text-brand-700">2 Checkout</li><li>›</li><li>3 Done</li></ol>
      <CheckoutForm defaultName={user.name} />
      <aside className="order-first h-fit space-y-2 rounded-card border border-line-200 bg-surface p-4 shadow-card md:sticky md:top-24 md:order-none">
        <h2 className="text-lg font-bold">Order summary</h2>
        {items.map((i, idx) => (
          // eslint-disable-next-line @next/next/no-img-element
          <p key={i.id} className="flex items-center gap-2 text-sm"><img src={i.variant.product.imageUrl} alt="" className="h-10 w-10 rounded-control object-cover" /><span className="flex-1">{i.variant.product.name} ({i.variant.label}) × {i.quantity}</span><span>{formatPaise(priced.lines[idx].net)}</span></p>
        ))}
        <div className="border-t border-line-200 pt-2">
          <p className="flex justify-between"><span>Subtotal</span><span>{formatPaise(priced.subtotal)}</span></p>
          {priced.discount > 0 && <p className="flex justify-between text-info-600"><span>{birthdayPets.length > 0 ? "Birthday offer" : "Discount"}</span><span>− {formatPaise(priced.discount)}</span></p>}
          <p className="flex justify-between text-lg font-bold"><span>Total</span><span>{formatPaise(priced.total)}</span></p>
        </div>
      </aside>
    </div>
  );
}
