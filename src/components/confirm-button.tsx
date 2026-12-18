"use client";
import type { ReactNode } from "react";

/** Submit button that asks for confirmation first (delete pet, cancel subscription). */
export function ConfirmButton({ message, className, children }: { message: string; className?: string; children: ReactNode }) {
  return <button className={className} onClick={(e) => { if (!window.confirm(message)) e.preventDefault(); }}>{children}</button>;
}
