"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { askProduct } from "@/actions/product-qa";

export function AskProduct({ productId, loggedIn }: { productId: string; loggedIn: boolean }) {
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!loggedIn) return <section className="rounded-card border border-line-200 bg-surface p-4"><h2 className="text-lg font-bold">Ask about this product</h2><p className="text-sm text-ink-600"><Link className="text-brand-600 underline" href={`/login?next=/products/${productId}`}>Log in</Link> to ask a question.</p></section>;
  return (
    <section className="space-y-2 rounded-card border border-line-200 bg-surface p-4" data-testid="ask-product">
      <h2 className="text-lg font-bold">Ask about this product</h2>
      <form onSubmit={(e) => { e.preventDefault(); setAnswer(null); setError(null); start(async () => { const r = await askProduct({ productId, question: q }); if (r.ok) setAnswer(r.data!.answer); else setError(r.error); }); }} className="flex flex-wrap gap-2">
        <label htmlFor="ask-q" className="sr-only">Your question</label>
        <input id="ask-q" value={q} onChange={(e) => setQ(e.target.value)} maxLength={200} placeholder="e.g. Is this good for sensitive tummies?" className="min-w-52 flex-1 rounded-control border border-line-200 bg-surface px-3 py-2" />
        <button disabled={pending} className="rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700 disabled:opacity-60">{pending ? "Thinking..." : "Ask"}</button>
      </form>
      {error && <p role="alert" className="text-sm text-danger-600">{error}</p>}
      {answer && <div role="status" data-testid="ask-answer"><p>{answer}</p><p className="mt-1 text-xs text-info-600">AI-generated from this product&apos;s details. It can be wrong.</p></div>}
    </section>
  );
}
