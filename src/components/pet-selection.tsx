"use client";
import Link from "next/link";
import { createContext, useContext, useState, useTransition, type ReactNode } from "react";
import { selectPet } from "@/actions/pets";
import { PetMascot } from "./pet-mascot";

type PetLite = { id: string; name: string; petType: "dog" | "cat" | "bird" | "fish" };
const EMOJI = { dog: "🐶", cat: "🐱", bird: "🦜", fish: "🐠" } as const;

type Ctx = { pets: PetLite[]; selectedId: string | null; choose: (id: string) => void };
const PetCtx = createContext<Ctx>({ pets: [], selectedId: null, choose: () => {} });

/**
 * Shows the chosen pet at once (chip and character change on click), then saves the choice on the server in the background.
 * The server still checks that the pet belongs to the user; this only removes the wait for the page refresh.
 */
export function PetSelectionProvider({ pets, serverSelectedId, children }: { pets: PetLite[]; serverSelectedId: string | null; children: ReactNode }) {
  const [pick, setPick] = useState<{ base: string | null; id: string } | null>(null);
  const [, start] = useTransition();
  // A pick only counts while the server value it was made against is still current; after the refresh the server value wins.
  const selectedId = pick && pick.base === serverSelectedId ? pick.id : serverSelectedId;
  function choose(id: string) {
    if (id === selectedId) return;
    setPick({ base: serverSelectedId, id });
    const fd = new FormData();
    fd.set("petId", id);
    start(async () => { await selectPet(fd); });
  }
  return <PetCtx.Provider value={{ pets, selectedId, choose }}>{children}</PetCtx.Provider>;
}

export function PetSwitcher() {
  const { pets, selectedId, choose } = useContext(PetCtx);
  if (pets.length === 0) return null;
  return (
    <nav aria-label="Choose your pet" className="flex flex-wrap items-center gap-1.5" data-testid="pet-switcher">
      {pets.map((p) => {
        const on = p.id === selectedId;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => choose(p.id)}
            aria-pressed={on}
            title={on ? `Shopping for ${p.name}` : `Switch to ${p.name}`}
            className={`flex items-center gap-1.5 rounded-full py-1 pl-1.5 pr-3 text-sm ${on ? "bg-surface font-bold text-brand-700" : "bg-white/15 text-white hover:bg-white/25"}`}
          >
            <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-brand-100 text-sm">{EMOJI[p.petType]}</span>{p.name}
          </button>
        );
      })}
      <Link href="/pets" className="rounded-full bg-white/15 px-3 py-1 text-sm hover:bg-white/25" aria-label="Add a pet">＋ Add pet</Link>
    </nav>
  );
}

export function SelectedMascot() {
  const { pets, selectedId } = useContext(PetCtx);
  const p = pets.find((x) => x.id === selectedId);
  return <PetMascot key={p?.id ?? "guest"} kind={p?.petType ?? "dog"} name={p?.name ?? "Paw"} />;
}
