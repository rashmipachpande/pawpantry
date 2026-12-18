"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveReview } from "@/actions/reviews";
import { useToast } from "./toast";

export function ReviewForm({ productId, initial }: { productId: string; initial?: { rating: number; body: string } }) {
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [body, setBody] = useState(initial?.body ?? "");
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  return (
    <form className="space-y-3 rounded-card border border-line-200 bg-surface p-4" onSubmit={(e) => {
      e.preventDefault();
      start(async () => {
        const r = await saveReview({ productId, rating, body });
        toast(r.ok ? "success" : "error", r.ok ? "Review saved" : r.error);
        if (r.ok) router.refresh();
      });
    }}>
      <p className="font-medium">{initial ? "Edit your review" : "Write a review"}</p>
      <div role="radiogroup" aria-label="Rating" className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)} className={`text-2xl ${n <= rating ? "text-amber-500" : "text-line-200"}`}>★</button>
        ))}
      </div>
      <label htmlFor="review-body" className="sr-only">Your review</label>
      <textarea id="review-body" value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} rows={3} className="w-full rounded-control border border-line-200 px-3 py-2" placeholder="What did your pet think?" />
      <button disabled={pending} className="rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700 disabled:opacity-60">{pending ? "Saving..." : "Save review"}</button>
    </form>
  );
}
