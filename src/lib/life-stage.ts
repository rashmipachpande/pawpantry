import { ageInYears } from "./dates";

export type PetType = "dog" | "cat" | "bird" | "fish";
export type PetStage = "young" | "adult" | "senior";

// The only place life-stage thresholds live (docs/design/11-overview.md).
// young: age < 1. adult: 1 <= age <= seniorAfter. senior: age > seniorAfter (whole years).
export const LIFE_STAGE_CONFIG: Record<PetType, { seniorAfter: number }> = {
  dog: { seniorAfter: 7 },
  cat: { seniorAfter: 10 },
  bird: { seniorAfter: 8 },
  fish: { seniorAfter: 5 },
};

export function lifeStage(type: PetType, birthDate: Date, now?: Date): PetStage {
  const age = ageInYears(birthDate, now);
  if (age < 1) return "young";
  return age > LIFE_STAGE_CONFIG[type].seniorAfter ? "senior" : "adult";
}
