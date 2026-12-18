-- Redesign extras (additive, no data loss): favourites ("Saved items") and order status steps.

-- Order status steps: placed stays the default; admin can move an order forward.
ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'packed';
ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'shipped';
ALTER TABLE "orders" ADD COLUMN "status_updated_at" TIMESTAMPTZ;

-- Favourites
CREATE TABLE "favorites" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "favorites_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "favorites_user_id_product_id_key" ON "favorites"("user_id", "product_id");
CREATE INDEX "favorites_user_id_idx" ON "favorites"("user_id");

ALTER TABLE "favorites" ADD CONSTRAINT "favorites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Same rule as every other table: row-level security on, no policies, so the public Supabase key reads nothing.
ALTER TABLE "favorites" ENABLE ROW LEVEL SECURITY;
