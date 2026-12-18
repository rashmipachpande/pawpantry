import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/guards";
import { getPetsAndSelected } from "@/lib/selected-pet";
import { logout } from "@/actions/auth";
import { selectPet } from "@/actions/pets";
import { ThemeToggle } from "./theme-toggle";

const EMOJI = { dog: "🐶", cat: "🐱", bird: "🦜", fish: "🐠" } as const;

export async function Header() {
  const user = await getCurrentUser();
  const [cartCount, favCount, ps] = user
    ? await Promise.all([
        db.cartItem.aggregate({ where: { userId: user.id }, _sum: { quantity: true } }).then((r) => r._sum.quantity ?? 0),
        db.favorite.count({ where: { userId: user.id } }),
        getPetsAndSelected(user.id),
      ])
    : [0, 0, null];
  const top = "rounded px-2 py-1 text-white/90 hover:bg-white/10";
  const sub = "rounded px-2 py-1 hover:bg-brand-50";
  return (
    <header className="sticky top-0 z-40">
      <div className="bg-topbar text-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5">
          <Link href="/" className="text-xl font-bold text-white">🐾 PawPantry</Link>
          {ps && ps.pets.length > 0 && (
            <nav aria-label="Choose your pet" className="flex flex-wrap items-center gap-1.5" data-testid="pet-switcher">
              {ps.pets.map((p) => {
                const on = p.id === ps.selected?.id;
                return (
                  <form key={p.id} action={selectPet}>
                    <input type="hidden" name="petId" value={p.id} />
                    <button
                      aria-pressed={on}
                      title={on ? `Shopping for ${p.name}` : `Switch to ${p.name}`}
                      className={`flex items-center gap-1.5 rounded-full py-1 pl-1.5 pr-3 text-sm ${on ? "bg-surface font-bold text-brand-700" : "bg-white/15 text-white hover:bg-white/25"}`}
                    >
                      <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-brand-100 text-sm">{EMOJI[p.petType]}</span>{p.name}
                    </button>
                  </form>
                );
              })}
              <Link href="/pets" className="rounded-full bg-white/15 px-3 py-1 text-sm hover:bg-white/25" aria-label="Add a pet">＋ Add pet</Link>
            </nav>
          )}
          <form action="/products" method="get" role="search" className="ml-auto hidden md:block">
            <input name="q" aria-label="Search products" placeholder="Search products" className="w-52 rounded-full bg-white/15 px-4 py-1.5 text-sm text-white placeholder:text-white/70" />
          </form>
          <div className="ml-auto flex flex-wrap items-center gap-1 text-sm md:ml-0">
            {user ? (
              <>
                <Link className={top} href="/favorites" aria-label={`Saved items, ${favCount}`}>♥ Saved{favCount > 0 ? ` (${favCount})` : ""}</Link>
                <Link className={`${top} font-medium`} href="/cart" aria-label={`Cart, ${cartCount} items`}>Cart ({cartCount})</Link>
                <Link className={top} href="/account">{user.name.split(" ")[0]}</Link>
                <form action={logout}><button className={top}>Log out</button></form>
              </>
            ) : (
              <>
                <Link className={top} href="/login">Log in</Link>
                <Link className="rounded-control bg-surface px-3 py-1 font-medium text-brand-700 hover:bg-brand-50" href="/signup">Sign up</Link>
              </>
            )}
            <ThemeToggle />
          </div>
        </div>
      </div>
      <div className="border-b border-line-200 bg-surface">
        <nav aria-label="Shop by pet" className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-1 px-4 py-1.5 text-sm font-medium">
          {([["dog", "Dogs"], ["cat", "Cats"], ["bird", "Birds"], ["fish", "Fish"]] as const).map(([p, label]) => (
            <Link key={p} className={sub} href={`/products?pet=${p}`}>{label}</Link>
          ))}
          <Link className={sub} href="/products">All products</Link>
          {user && (
            <span className="ml-auto flex flex-wrap gap-1">
              <Link className={sub} href="/pets">Pets</Link>
              <Link className={sub} href="/orders">Orders</Link>
              {user.role === "admin" && <Link className={sub} href="/admin">Admin</Link>}
            </span>
          )}
        </nav>
      </div>
    </header>
  );
}
