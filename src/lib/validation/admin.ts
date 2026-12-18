import { z } from "zod";

export const variantSchema = z.object({
  id: z.string().uuid().optional(),
  label: z.string().trim().min(1, "Each pack needs a label").max(30),
  price: z.coerce.number({ message: "Enter a price" }).positive("Price must be above 0").max(1_000_000),
  stock: z.coerce.number({ message: "Enter stock" }).int("Stock must be a whole number").min(0, "Stock cannot be negative").max(100000),
});

export const productSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Enter a name").max(120),
  description: z.string().trim().min(5, "Enter a description").max(1000),
  petType: z.enum(["dog", "cat", "bird", "fish"], { message: "Choose a pet type" }),
  lifeStage: z.enum(["young", "adult", "senior", "all"], { message: "Choose a life stage" }),
  category: z.enum(["food", "toys", "grooming", "health"], { message: "Choose a category" }),
  imageUrl: z.string().trim().url("Enter a valid image URL").refine((u) => /^https?:\/\//i.test(u), "Image URL must start with http or https"),
  isActive: z.boolean(),
  variants: z.array(variantSchema).min(1, "Add at least one pack size").max(6)
    .refine((v) => new Set(v.map((x) => x.label.toLowerCase())).size === v.length, "Pack labels must be different"),
});
