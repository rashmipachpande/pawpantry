"use client";
import { useState } from "react";

/** Hover lens on desktop; click or Enter opens a large view (works on phones). Esc closes. */
export function ImageZoom({ src, alt }: { src: string; alt: string }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={`Enlarge photo of ${alt}`}
        data-testid="image-zoom"
        onClick={() => setOpen(true)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setPos(null)}
        className="relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-card"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover transition-transform duration-100"
          style={pos ? { transform: "scale(2)", transformOrigin: `${pos.x}% ${pos.y}%` } : undefined}
        />
      </button>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          data-testid="image-zoom-dialog"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setOpen(false)}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        >
          <button autoFocus aria-label="Close photo" onClick={() => setOpen(false)} className="absolute right-4 top-4 rounded-full bg-surface px-3 py-1 text-lg">✕</button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} className="max-h-[90vh] max-w-full rounded-card object-contain" />
        </div>
      )}
    </>
  );
}
