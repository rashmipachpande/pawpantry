"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="rounded-card border border-line-200 bg-surface p-10 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-ink-600">Please try again. Your cart and orders are safe.</p>
      <button onClick={reset} className="mt-4 rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700">Retry</button>
    </div>
  );
}
