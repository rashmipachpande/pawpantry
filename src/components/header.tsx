import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/guards";
import { logout } from "@/actions/auth";

export async function Header() {
  const user = await getCurrentUser();
  const cartCount = user ? (await db.cartItem.aggregate({ where: { userId: user.id }, _sum: { quantity: true } }))._sum.quantity ?? 0 : 0;
  const link = "rounded px-2 py-1 hover:bg-brand-50";
  return (
    <header className="sticky top-0 z-40 border-b border-line-200 bg-white">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link href="/" className="text-xl font-bold text-brand-600">🐾 PawPantry</Link>
        <nav aria-label="Shop by pet" className="flex flex-wrap gap-1 text-sm">
          {([["dog", "Dogs"], ["cat", "Cats"], ["bird", "Birds"], ["fish", "Fish"]] as const).map(([p, label]) => (
            <Link key={p} className={link} href={`/products?pet=${p}`}>{label}</Link>
          ))}
          <Link className={link} href="/products">All products</Link>
        </nav>
        <div className="ml-auto flex flex-wrap items-center gap-1 text-sm">
          {user ? (
            <>
              <Link className={link} href="/pets">Pets</Link>
              <Link className={link} href="/orders">Orders</Link>
              {user.role === "admin" && <Link className={link} href="/admin">Admin</Link>}
              <Link className={link} href="/account">{user.name.split(" ")[0]}</Link>
              <Link className={`${link} font-medium`} href="/cart" aria-label={`Cart, ${cartCount} items`}>Cart ({cartCount})</Link>
              <form action={logout}><button className={link}>Log out</button></form>
            </>
          ) : (
            <>
              <Link className={link} href="/login">Log in</Link>
              <Link className="rounded-control bg-brand-600 px-3 py-1 font-medium text-white hover:bg-brand-700" href="/signup">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
