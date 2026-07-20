# Code Explanation

This document explains the key files and patterns in VCS so you can defend any part of the codebase in a viva.

## Entry Point
- `src/main.tsx` — renders `<App />` inside React StrictMode and loads `index.css`.
- `src/App.tsx` — wraps the app in providers (Theme, Toast, Auth, Wishlist, Compare) and defines the router with lazy-loaded routes.

## Providers (`src/lib/`)
- `auth.tsx` — `AuthProvider` subscribes to `supabase.auth.onAuthStateChange`, loads the user's `profiles` row, and exposes `signIn`, `signUp`, `signOut`, `refreshProfile`. The `onAuthStateChange` callback wraps async work in an IIFE to avoid the documented deadlock.
- `theme.tsx` — toggles a `dark` class on `<html>` and persists choice in `localStorage`.
- `toast.tsx` — a lightweight notification system with auto-dismiss.
- `wishlist.tsx` — loads the user's wishlist from Supabase and exposes `toggle` / `has`.
- `compare.tsx` — in-memory tray of up to 3 cars for the Compare page.

## Data Access (`src/lib/supabase.ts`)
- Creates the Supabase client singleton from env vars.
- Exports TypeScript types (`Car`, `Mechanic`, `Review`, `Profile`) matching the database.
- Exports `formatPKR` and `formatPKRShort` for Pakistani Rupee formatting (Lakh/Crore).

## Logic (`src/lib/`)
- `chatbot.ts` — `getChatResponse(message)` classifies intent via keyword/regex checks, queries Supabase, and returns a reply + optional car suggestions + optional navigation action. See `CHATBOT_LOGIC.md`.
- `recommend.ts` — `recommendCars(input)` scores all approved cars against user preferences. See `AI_RECOMMENDATION.md`.

## Components (`src/components/`)
- `Layout.tsx` — composes Navbar + page content + Footer + Chatbot.
- `Navbar.tsx` — sticky glass navbar with theme toggle, wishlist badge, user menu, mobile drawer.
- `Footer.tsx` — brand, links, contact info.
- `CarCard.tsx` — reusable card with wishlist + compare toggles; used on Home, Cars, Recommend, Buyer dashboard.
- `Chatbot.tsx` — floating assistant with typing animation, quick replies, scrollable messages, car suggestion cards.
- `Rating.tsx` — star + numeric rating display.

## Pages (`src/pages/`)
- `HomePage.tsx` — animated hero, stats, brand grid, featured cars, features, CTA.
- `CarsPage.tsx` — search + sidebar filters (brand, fuel, transmission, body, price, year, color) + sort; reads URL query params for brand/body.
- `CarDetailPage.tsx` — image slider, 360° placeholder, specs grid, description, features, pros/cons, EMI calculator, reviews (write + list), related cars.
- `ComparePage.tsx` — table comparing up to 3 cars with best-value highlighting.
- `RecommendPage.tsx` — preference form + ranked results with match %.
- `MechanicsPage.tsx` — searchable, city-filterable mechanic cards with Google Maps links.
- `LoginPage.tsx` / `SignupPage.tsx` — auth forms with role selection.
- `BuyerDashboard.tsx` — stats, wishlist, recently viewed, profile.
- `SellerDashboard.tsx` — stats, create-listing form, list of own cars with delete.
- `AdminDashboard.tsx` — overview, car approval, users table, mechanics grid.
- `AboutPage.tsx` / `ContactPage.tsx` — static content + contact form.

## Styling
- `tailwind.config.js` — brand (red) + accent (blue) color ramps, Poppins/Inter fonts, custom animations.
- `src/index.css` — Tailwind layers + component classes (`.btn`, `.card`, `.input`, `.glass`, `.badge`) + scrollbar styling.

## Patterns
- **Lazy loading**: every page is `React.lazy`-imported; Suspense shows a spinner.
- **Context for cross-cutting state**: auth, theme, wishlist, compare, toasts.
- **Supabase client singleton**: one client, imported wherever needed.
- **`maybeSingle()`** for zero-or-one queries to avoid throwing.
- **RLS-friendly inserts**: `user_id` columns default to `auth.uid()` so client inserts omitting `user_id` still satisfy `WITH CHECK`.
