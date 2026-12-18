# Data model

Source: PRD "Data model". Ten tables in PostgreSQL, accessed through Prisma. Money is stored as integer paise (₹1 = 100 paise). Times are stored in UTC and shown in Asia/Kolkata.

## ER diagram

```mermaid
erDiagram
    users ||--o{ pets : owns
    users ||--o{ cart_items : has
    users ||--o{ orders : places
    users ||--o{ reviews : writes
    users ||--o{ subscriptions : holds
    products ||--|{ product_variants : "has pack sizes"
    products ||--o{ reviews : receives
    products ||--o| review_summaries : "summarised by"
    product_variants ||--o{ cart_items : "in"
    product_variants ||--o{ order_items : "bought as"
    product_variants ||--o{ subscriptions : "repeats"
    orders ||--|{ order_items : contains

    users {
        uuid id PK
        text name
        text email UK
        text password_hash
        enum role
        timestamptz created_at
    }
    pets {
        uuid id PK
        uuid user_id FK
        text name
        enum pet_type
        date birth_date
        decimal weight_kg "optional"
    }
    products {
        uuid id PK
        text name
        text description
        enum pet_type
        enum life_stage
        enum category
        text image_url
        bool is_active
        timestamptz created_at
    }
    product_variants {
        uuid id PK
        uuid product_id FK
        text label
        int price_paise
        int stock "never below 0"
    }
    cart_items {
        uuid id PK
        uuid user_id FK
        uuid variant_id FK
        int quantity
        bool is_subscription
    }
    orders {
        uuid id PK
        uuid user_id FK
        enum status
        int subtotal_paise
        int discount_paise
        int total_paise
        text ship_name
        text phone
        text address_line
        text city
        text pincode
        text payment_method
        timestamptz created_at
    }
    order_items {
        uuid id PK
        uuid order_id FK
        uuid variant_id FK
        text product_name
        text variant_label
        int unit_price_paise
        int quantity
        int discount_pct
    }
    reviews {
        uuid id PK
        uuid user_id FK
        uuid product_id FK
        int rating "1 to 5"
        text body
        timestamptz created_at
    }
    review_summaries {
        uuid product_id PK
        text summary
        json tags
        int review_count
        timestamptz generated_at
    }
    subscriptions {
        uuid id PK
        uuid user_id FK
        uuid variant_id FK
        int quantity
        int discount_pct
        enum status
        date next_date
    }
```

## Enums

| Enum | Values |
| --- | --- |
| `Role` | `user`, `admin` |
| `PetType` | `dog`, `cat`, `bird`, `fish` |
| `LifeStage` (products) | `young`, `adult`, `senior`, `all` |
| `LifeStage` (pets, derived, not stored) | `young`, `adult`, `senior` |
| `Category` | `food`, `toys`, `grooming`, `health` |
| `OrderStatus` | `placed` (only value in v1; room for `shipped`, `delivered`) |
| `SubscriptionStatus` | `active`, `cancelled` |

## Tables

### users
| Column | Type | Rules |
| --- | --- | --- |
| id | uuid | PK |
| name | text | required |
| email | text | unique, stored lower-case |
| password_hash | text | bcrypt; never returned to the browser |
| role | Role | default `user`; admin only by seed or database edit |
| created_at | timestamptz | default now |

### pets
| Column | Type | Rules |
| --- | --- | --- |
| id | uuid | PK |
| user_id | uuid | FK users, delete cascades |
| name | text | required; escaped on display |
| pet_type | PetType | required |
| birth_date | date | required, not in the future; age and life stage are derived |
| weight_kg | decimal(5,2) | optional, must be above 0 |

Life stage is **not stored**; it is computed from `pet_type` and `birth_date` (see 11-overview.md).

### products
| Column | Type | Rules |
| --- | --- | --- |
| id | uuid | PK |
| name | text | required |
| description | text | required |
| pet_type | PetType | required (P1) |
| life_stage | LifeStage | required (P1); `all` for any-stage items |
| category | Category | required |
| image_url | text | required, http(s) URL |
| is_active | bool | default true; false hides it from the store |
| created_at | timestamptz | default now |

Index: `(pet_type, life_stage, category)`.

### product_variants
| Column | Type | Rules |
| --- | --- | --- |
| id | uuid | PK |
| product_id | uuid | FK products, delete cascades |
| label | text | "1 kg", "3 kg", "10 kg" for food; "Default" otherwise |
| price_paise | int | greater than 0 |
| stock | int | check `stock >= 0` |

Every product has at least one variant. Food has three (1, 3, 10 kg). Unique `(product_id, label)`.

### cart_items
| Column | Type | Rules |
| --- | --- | --- |
| id | uuid | PK |
| user_id | uuid | FK users, delete cascades |
| variant_id | uuid | FK product_variants |
| quantity | int | whole number, at least 1, at most current stock |
| is_subscription | bool | true for "Repeat every month" lines |

Unique `(user_id, variant_id, is_subscription)` so the same variant merges. Index `(user_id)`.

### orders
| Column | Type | Rules |
| --- | --- | --- |
| id | uuid | PK; a short order number is shown on the success page |
| user_id | uuid | FK users |
| status | OrderStatus | default `placed` |
| subtotal_paise | int | sum of line prices before discount |
| discount_paise | int | total discount |
| total_paise | int | subtotal minus discount |
| ship_name, phone, address_line, city | text | required |
| pincode | text | exactly 6 digits |
| payment_method | text | e.g. `card`, `upi`, `cod`; no card data stored |
| created_at | timestamptz | default now |

Index `(user_id)`. Orders are always read by `(id, user_id)` together (E1).

### order_items (price snapshot)
| Column | Type | Rules |
| --- | --- | --- |
| id | uuid | PK |
| order_id | uuid | FK orders, delete cascades |
| variant_id | uuid | FK product_variants (for stock and review eligibility) |
| product_name, variant_label | text | copied at purchase time |
| unit_price_paise | int | price paid per unit before discount |
| quantity | int | at least 1 |
| discount_pct | int | 0, 5 or 10; the winning discount for this line |

### reviews
| Column | Type | Rules |
| --- | --- | --- |
| id | uuid | PK |
| user_id | uuid | FK users |
| product_id | uuid | FK products |
| rating | int | check 1 to 5 |
| body | text | max 1000 characters; escaped on display; passed to AI as data only |
| created_at | timestamptz | default now |

Unique `(user_id, product_id)`. Only users with the product in a past order may insert.

### review_summaries
| Column | Type | Rules |
| --- | --- | --- |
| product_id | uuid | PK and FK products |
| summary | text | 2 to 3 sentences |
| tags | json | array of 3 to 4 short strings |
| review_count | int | count when generated |
| generated_at | timestamptz | |

Row exists only for products with 3 or more reviews. On AI failure the old row is kept.

### subscriptions
| Column | Type | Rules |
| --- | --- | --- |
| id | uuid | PK |
| user_id | uuid | FK users |
| variant_id | uuid | FK product_variants |
| quantity | int | at least 1 |
| discount_pct | int | 5 |
| status | SubscriptionStatus | default `active` |
| next_date | date | one month after creation; advanced by one month on each renewal |

## Indexes and constraints summary

| Where | What |
| --- | --- |
| `users.email` | unique |
| `products` | index `(pet_type, life_stage, category)` |
| `product_variants` | unique `(product_id, label)`; check `stock >= 0`; check `price_paise > 0` |
| `cart_items` | unique `(user_id, variant_id, is_subscription)`; index `(user_id)` |
| `orders` | index `(user_id)` |
| `reviews` | unique `(user_id, product_id)`; check `rating BETWEEN 1 AND 5` |

## Notes
- The `stock >= 0` check in the database is the last line of defence; the guarded `UPDATE ... WHERE stock >= qty` in the order transaction is the main one.
- `order_items.variant_id` has no cascade from variants: deactivate products instead of deleting them so history stays intact.
- Maps to PRD items: P1, P2 (pets table), P4 (variants), F5 to F7, E2, E4, E5.


## Added 18 Dec 2026
- `favorites`: id, user_id, product_id, created_at; unique `(user_id, product_id)`; both foreign keys cascade; RLS on, no policies.
- `OrderStatus` enum: `placed`, `packed`, `shipped` (new values added; `placed` stays the default).
- `orders.status_updated_at`: nullable timestamp set when an admin advances the status.
