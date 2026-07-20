# Database Design

VCS uses Supabase PostgreSQL. All tables have Row Level Security enabled.

## Tables

### profiles
Extends `auth.users`. Created automatically by a trigger on signup.
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | References `auth.users(id)` |
| email | text | |
| full_name | text | |
| role | text | `buyer` / `seller` / `admin` (default `buyer`) |
| phone | text | |
| avatar_url | text | |
| city | text | |
| created_at | timestamptz | |

**RLS**: owner can SELECT/UPDATE own row; admins can SELECT all.

### cars
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| seller_id | uuid FK → auth.users | nullable |
| brand, model, variant | text | |
| year | int | |
| mileage, fuel, transmission, engine | text | |
| horsepower, torque, color, body_type, top_speed | text | |
| seats | int | |
| price | numeric | PKR |
| dealer, description | text | |
| features | text[] | array |
| rating | numeric | 0–5 |
| status | text | `pending` / `approved` / `sold` / `rejected` |
| image_url, images | text / text[] | |
| created_at | timestamptz | |

**RLS**: public SELECT; sellers INSERT/UPDATE/DELETE own; admins can update/delete any.

### mechanics
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| name | text | |
| experience | int | years |
| specialization | text | |
| rating | numeric | |
| phone, email, workshop_address, city | text | |
| lat, lng | numeric | for Google Maps |
| availability | text | e.g. "Mon-Sat 9am-7pm" |
| image_url | text | |
| verified | boolean | |

**RLS**: public SELECT; admin-only INSERT/UPDATE/DELETE.

### reviews
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| car_id | uuid FK → cars | |
| user_id | uuid FK → auth.users | |
| user_name | text | denormalized |
| rating | int | 1–5 |
| comment | text | |
| created_at | timestamptz | |

**RLS**: public SELECT; owner INSERT; owner or admin DELETE.

### wishlist
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| user_id | uuid FK → auth.users | defaults to `auth.uid()` |
| car_id | uuid FK → cars | |
| created_at | timestamptz | |
| | UNIQUE | (user_id, car_id) |

**RLS**: owner-scoped SELECT/INSERT/DELETE.

### comparisons
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| user_id | uuid FK → auth.users | |
| car_ids | uuid[] | up to 3 |
| created_at | timestamptz | |

**RLS**: owner-scoped CRUD.

### chat_messages
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| user_id | uuid FK → auth.users | |
| role | text | `user` / `assistant` |
| content | text | |
| created_at | timestamptz | |

**RLS**: owner-scoped SELECT/INSERT/DELETE.

## Indexes
- `cars(brand)`, `cars(price)`, `cars(status)`
- `mechanics(city)`
- `reviews(car_id)`
- `chat_messages(user_id, created_at)`

## Trigger
`handle_new_user` — AFTER INSERT on `auth.users` inserts a `profiles` row using metadata (`full_name`, `role`) from the sign-up payload.
