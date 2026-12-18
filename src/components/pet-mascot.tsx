"use client";
import { useEffect, useRef, useState } from "react";

type Kind = "dog" | "cat" | "bird" | "fish";

/** Hand-drawn SVG characters. `.m-idle` is the calm mouth, `.m-smile` shows while happy. No libraries, a few KB. */
function Character({ kind }: { kind: Kind }) {
  const eye = (x: number, y: number) => (
    <g>
      <circle cx={x} cy={y} r="5.5" fill="#1c1917" />
      <circle cx={x + 1.8} cy={y - 1.8} r="1.8" fill="#fff" />
    </g>
  );
  const cheeks = <><circle cx="29" cy="60" r="5" fill="#fb7185" opacity=".35" /><circle cx="71" cy="60" r="5" fill="#fb7185" opacity=".35" /></>;
  if (kind === "dog")
    return (
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <ellipse cx="20" cy="42" rx="13" ry="22" fill="#8a5a2b" transform="rotate(12 20 42)" />
        <ellipse cx="80" cy="42" rx="13" ry="22" fill="#8a5a2b" transform="rotate(-12 80 42)" />
        <circle cx="50" cy="52" r="31" fill="#e9b872" />
        <ellipse cx="50" cy="63" rx="15" ry="11" fill="#f7dcae" />
        {eye(38, 46)}{eye(62, 46)}{cheeks}
        <ellipse cx="50" cy="57" rx="6" ry="4.4" fill="#1c1917" />
        <path className="m-idle" d="M44 68 Q50 71 56 68" stroke="#1c1917" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <g className="m-smile">
          <path d="M40 65 Q50 79 60 65 Z" fill="#7f1d1d" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
          <path d="M45 70 Q50 80 55 70 Z" fill="#fb7185" />
        </g>
      </svg>
    );
  if (kind === "cat")
    return (
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d="M20 40 L24 10 L44 26 Z" fill="#c4a484" /><path d="M80 40 L76 10 L56 26 Z" fill="#c4a484" />
        <path d="M25 33 L27 18 L37 27 Z" fill="#f9a8d4" /><path d="M75 33 L73 18 L63 27 Z" fill="#f9a8d4" />
        <circle cx="50" cy="54" r="31" fill="#d9b98c" />
        <path d="M34 28 L38 40 M50 24 L50 38 M66 28 L62 40" stroke="#a47c52" strokeWidth="3" strokeLinecap="round" />
        {eye(38, 52)}{eye(62, 52)}{cheeks}
        <path d="M46 60 L54 60 L50 65 Z" fill="#f472b6" />
        <path className="m-idle" d="M44 70 Q50 72 56 70" stroke="#1c1917" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path className="m-smile" d="M40 66 Q45 76 50 66 Q55 76 60 66" stroke="#1c1917" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M10 58 H30 M10 66 L30 63 M90 58 H70 M90 66 L70 63" stroke="#57534e" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  if (kind === "bird")
    return (
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d="M44 24 Q40 8 50 14 Q58 6 56 24" fill="#16a34a" />
        <circle cx="50" cy="54" r="33" fill="#facc15" />
        <ellipse cx="22" cy="62" rx="10" ry="17" fill="#eab308" transform="rotate(20 22 62)" />
        <ellipse cx="78" cy="62" rx="10" ry="17" fill="#eab308" transform="rotate(-20 78 62)" />
        {eye(38, 46)}{eye(62, 46)}{cheeks}
        <path d="M43 56 L57 56 L50 66 Z" fill="#f97316" />
        <path className="m-idle" d="M45 71 Q50 73 55 71" stroke="#92400e" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path className="m-smile" d="M38 63 Q50 80 62 63" stroke="#92400e" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      </svg>
    );
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M78 50 L98 32 L98 68 Z" fill="#fb923c" />
      <ellipse cx="50" cy="52" rx="34" ry="28" fill="#f97316" />
      <path d="M44 26 Q52 8 62 26 Z" fill="#fdba74" />
      <path d="M40 74 Q50 88 62 74 Z" fill="#fdba74" />
      <ellipse cx="46" cy="52" rx="18" ry="14" fill="#fdba74" opacity=".55" />
      {eye(34, 46)}
      <circle cx="30" cy="62" r="4" fill="#fb7185" opacity=".4" />
      <path className="m-idle" d="M24 62 Q29 65 34 62" stroke="#1c1917" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path className="m-smile" d="M22 58 Q30 72 40 58" stroke="#1c1917" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <circle cx="12" cy="22" r="4" fill="#bae6fd" stroke="#7dd3fc" /><circle cx="20" cy="12" r="2.6" fill="#bae6fd" stroke="#7dd3fc" />
    </svg>
  );
}

/** Floating character for the selected pet. Hover, tap or keyboard focus: it smiles and twirls once. */
export function PetMascot({ kind, name }: { kind: Kind; name: string }) {
  const [happy, setHappy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  function cheer() {
    if (happy) return;
    setHappy(true);
    timer.current = setTimeout(() => setHappy(false), 1100);
  }
  return (
    <button
      type="button"
      data-testid="pet-mascot"
      data-pet-kind={kind}
      aria-label={`Say hi to ${name}`}
      className={`mascot ${happy ? "is-happy" : ""}`}
      onPointerEnter={cheer}
      onClick={cheer}
      onFocus={cheer}
    >
      <span className="bubble" role="status">{happy ? `Hi! I’m ${name} 🐾` : ""}</span>
      <Character kind={kind} />
    </button>
  );
}
