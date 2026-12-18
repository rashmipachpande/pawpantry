"use client";
import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  const o = new MutationObserver(cb);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => o.disconnect();
};

/** Dark mode switch. The choice is kept in localStorage; an inline script in the layout applies it before paint. */
export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === "dark", () => false);
  function toggle() {
    const next = !dark;
    if (next) document.documentElement.dataset.theme = "dark"; else delete document.documentElement.dataset.theme;
    try { localStorage.setItem("pp_theme", next ? "dark" : "light"); } catch {}
  }
  return (
    <button type="button" onClick={toggle} aria-pressed={dark} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} data-testid="theme-toggle"
      className="rounded px-2 py-1 text-white/90 hover:bg-white/10">
      {dark ? "☀️" : "🌙"}
    </button>
  );
}
