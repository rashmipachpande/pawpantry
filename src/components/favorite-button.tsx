"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleFavorite } from "@/actions/favorites";
import { useToast } from "./toast";

/** Heart on product cards and the product page. Logged-out visitors are sent to log in and come back. */
export function FavoriteButton({ productId, name, saved, loggedIn, className = "" }: { productId: string; name: string; saved: boolean; loggedIn: boolean; className?: string }) {
  const [on, setOn] = useState(saved);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  function click(e: React.MouseEvent) {
    e.preventDefault(); e.stopPropagation();
    if (!loggedIn) { router.push(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`); return; }
    const next = !on;
    setOn(next); // optimistic; rolled back if the server says no
    start(async () => {
      const r = await toggleFavorite(productId);
      if (!r.ok) { setOn(!next); toast("error", r.error); return; }
      setOn(!!r.data?.saved);
      toast("success", r.data?.saved ? `Added ${name} to wishlist` : `Removed ${name} from wishlist`);
    });
  }
  return (
    <button type="button" onClick={click} disabled={pending} aria-pressed={on} data-testid="favorite-button"
      aria-label={on ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
      className={`grid h-9 w-9 place-items-center rounded-full border border-line-200 bg-surface/95 text-lg shadow-card hover:scale-110 disabled:opacity-60 ${on ? "text-danger-600" : "text-ink-600"} ${className}`}>
      <span aria-hidden>{on ? "♥" : "♡"}</span>
    </button>
  );
}
