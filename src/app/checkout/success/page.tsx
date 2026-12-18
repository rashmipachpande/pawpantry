import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUserPage } from "@/lib/guards";
import { uuid } from "@/lib/validation/shop";

export default async function SuccessPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUserPage("/orders");
  const sp = await searchParams;
  const id = uuid.safeParse(sp.order);
  if (!id.success) notFound();
  const order = await db.order.findFirst({ where: { id: id.data, userId: user.id }, select: { id: true, orderNo: true } });
  if (!order) notFound();
  return (
    <div className="mx-auto max-w-md rounded-card border border-line-200 bg-surface p-8 text-center">
      <h1 className="text-2xl font-bold text-good-600">Order placed!</h1>
      <p className="mt-2">Your order number is <strong>PP-{order.orderNo}</strong>.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href={`/orders/${order.id}`} className="rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700">View order</Link>
        <Link href="/products" className="rounded-control border border-line-200 px-4 py-2">Keep shopping</Link>
      </div>
    </div>
  );
}
