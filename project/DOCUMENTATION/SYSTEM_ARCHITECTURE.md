# System Architecture

## Overview
VCS is a single-page application (SPA) with a clear separation between presentation (React) and data (Supabase). There is no custom Node.js server — Supabase provides the database, auth, and REST API as a managed service.

## Layers

### 1. Presentation Layer (React + Tailwind)
- **Pages** (`src/pages/`): one file per route.
- **Components** (`src/components/`): reusable UI — `Navbar`, `Footer`, `Layout`, `CarCard`, `Chatbot`, `Rating`.
- **Design system** (`src/index.css` + `tailwind.config.js`): brand color ramp, fonts (Poppins + Inter), glassmorphism, buttons, cards, inputs.

### 2. State Layer (React Context)
- `AuthProvider` — session, profile, sign-in/up/out.
- `ThemeProvider` — light/dark mode with localStorage persistence.
- `WishlistProvider` — per-user saved cars synced to Supabase.
- `CompareProvider` — in-memory comparison tray (max 3 cars).
- `ToastProvider` — transient notifications.

### 3. Logic Layer (`src/lib/`)
- `supabase.ts` — singleton client + TypeScript types + PKR formatters.
- `chatbot.ts` — rule-based NLU returning replies, navigation actions, and car suggestions.
- `recommend.ts` — scoring algorithm for AI recommendations.

### 4. Data Layer (Supabase)
- **PostgreSQL** database with 7 tables.
- **Row Level Security** on every table.
- **Auth** with email/password, JWT sessions, auto-created profiles via trigger.
- **REST API** auto-generated (PostgREST), consumed via `@supabase/supabase-js`.

## Request Flow
1. User interacts with a page.
2. Page calls `supabase.from(...)` (typed JS client).
3. Supabase validates the JWT, evaluates RLS policies, returns rows.
4. Page renders data; contexts update UI state (wishlist, toasts, etc.).

## Authentication Flow
1. User submits sign-up form → `supabase.auth.signUp()` with `full_name` + `role` in metadata.
2. A database trigger (`handle_new_user`) inserts a row into `profiles` with the chosen role.
3. On login, `supabase.auth.signInWithPassword()` returns a session JWT.
4. `onAuthStateChange` updates the `AuthProvider`; the profile is loaded from `profiles`.
5. Protected routes check `user` and `profile.role`.

## Routing
React Router with lazy-loaded routes and a `<Suspense>` fallback. Routes:
- `/` Home
- `/cars`, `/cars/:id` Catalogue + details
- `/compare` Compare
- `/recommend` AI Recommendation
- `/mechanics` Mechanic Locator
- `/about`, `/contact`
- `/login`, `/signup`
- `/buyer`, `/seller`, `/admin` Dashboards (role-protected)

## Security
- JWT sessions managed by Supabase Auth.
- Passwords hashed with bcrypt (handled by Supabase Auth).
- RLS policies enforce: public read for listings; owner-only writes; admin-only for admin actions.
- `auth.uid()` used in all policies (never `current_user`).
- Owner columns default to `auth.uid()` so inserts succeed without the client passing `user_id`.
