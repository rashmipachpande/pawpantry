import { z } from "zod";

export const uuid = z.string().uuid();

export const petSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Enter the pet's name").max(40),
  petType: z.enum(["dog", "cat", "bird", "fish"], { message: "Choose a pet type" }),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a date of birth")
    .refine((s) => !Number.isNaN(Date.parse(s)), "Enter a valid date")
    .refine((s) => new Date(s) <= new Date(), "Date of birth cannot be in the future")
    .refine((s) => new Date(s).getUTCFullYear() >= 1990, "Date of birth is too long ago"),
  weightKg: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? Number(v) : undefined))
    .refine((v) => v === undefined || (Number.isFinite(v) && v > 0 && v <= 200), "Weight must be between 0 and 200 kg"),
});

export const addToCartSchema = z.object({
  variantId: uuid,
  quantity: z.coerce.number().int("Quantity must be a whole number").min(1, "Quantity must be at least 1").max(99),
  isSubscription: z.boolean().default(false),
});

export const updateCartSchema = z.object({
  cartItemId: uuid,
  quantity: z.coerce.number().int("Quantity must be a whole number").min(1, "Quantity must be at least 1").max(99),
});

export const checkoutSchema = z.object({
  shipName: z.string().trim().min(1, "Enter your name").max(80),
  phone: z.string().trim().regex(/^\d{10}$/, "Phone must be 10 digits"),
  addressLine: z.string().trim().min(5, "Enter your address").max(200),
  city: z.string().trim().min(1, "Enter your city").max(60),
  pincode: z.string().trim().regex(/^\d{6}$/, "Pincode must be 6 digits"),
  paymentMethod: z.enum(["card", "upi", "cod"], { message: "Choose a payment method" }),
});
