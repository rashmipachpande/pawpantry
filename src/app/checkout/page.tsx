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
    <div className="grid gap-8 md:grid-cols-[1fr_340px]">
      <CheckoutForm defaultName={user.name} />
      <aside className="h-fit space-y-2 rounded-card border border-line-200 bg-surface p-4">
        <h2 className="text-lg font-bold">Order summary</h2>
        {items.map((i, idx) => (
          <p key={i.id} className="flex justify-between gap-2 text-sm"><span>{i.variant.product.name} ({i.variant.label}) × {i.quantity}</span><span>{formatPaise(priced.lines[idx].net)}</span></p>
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
