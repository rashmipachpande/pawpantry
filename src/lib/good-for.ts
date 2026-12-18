import { lifeStage, type PetType } from "./life-stage";

type PetLike = { name: string; petType: PetType; birthDate: Date };
type ProductLike = { petType: PetType; lifeStage: "young" | "adult" | "senior" | "all" };

/** A product matches a pet when pet type is equal and life stage is equal or the product suits all. */
export function matchingPets<T extends PetLike>(product: ProductLike, pets: T[], now?: Date): T[] {
  return pets.filter(
    (p) => p.petType === product.petType && (product.lifeStage === "all" || product.lifeStage === lifeStage(p.petType, p.birthDate, now)),
  );
}
