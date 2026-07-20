# Virtual Car Showroom (VCS) — AI-Powered Full Stack Web Application

A production-style, AI-powered Virtual Car Showroom built as a Final Year Project. Browse, compare, and buy cars smarter with AI recommendations, an intelligent chatbot, mechanic locator, finance calculators, and role-based dashboards.

## Tech Stack

| Layer | Technology |
|------|-----------|
| Frontend | React + Vite + TypeScript |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| Routing | React Router DOM |
| Backend / Database / Auth | Supabase (PostgreSQL + Auth + Row Level Security) |
| Icons | Lucide React |
| Images | Pexels (royalty-free) |

> Note: The original spec called for Node.js/Express/MySQL. This implementation uses Supabase (PostgreSQL + built-in auth + REST APIs) which provides the same functionality (REST APIs, JWT auth, password hashing, role-based access) as a managed service, making it ideal for a deployable FYP. All backend logic, schema, and RLS policies are defined and documented.

## Features

- **Home page** with animated hero, brand grid, featured cars, stats
- **Car catalogue** with instant filtering (brand, fuel, transmission, body type, price, year, color) and sorting
- **Car details** with image slider, specs, features, pros/cons, reviews, EMI calculator, related cars
- **Compare** up to 3 cars side-by-side with best-value highlighting
- **AI Recommendation** engine scoring cars against user preferences (budget, fuel, family size, purpose)
- **AI Chatbot** with rule-based NLU: budget search, brand search, mechanic suggestions, feature explanations, navigation, quick replies, typing animation, chat history persistence
- **Mechanic Locator** with verified mechanics, ratings, hours, Google Maps links, city filter
- **Authentication** — JWT-based email/password sign-up & login, role-based access (buyer/seller/admin), protected routes
- **Buyer Dashboard** — wishlist, recently viewed, profile
- **Seller Dashboard** — create listings (pending approval), view stats, delete listings
- **Admin Dashboard** — overview, manage cars (approve/reject), users, mechanics, system status
- **Dark mode** with system preference detection
- **Responsive** mobile → desktop
- **Lazy loading** + code splitting for all routes

## Getting Started

The dev server runs automatically in this environment. For local setup:

```bash
npm install
npm run dev      # development
npm run build    # production build
npm run typecheck
```

Environment variables (pre-populated): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.

## Folder Structure

```
src/
  components/     Reusable UI (Navbar, Footer, CarCard, Chatbot, Layout, Rating)
  pages/          Route pages (Home, Cars, CarDetail, Compare, Recommend, Mechanics, Auth, Dashboards, About, Contact)
  lib/            Supabase client, auth context, theme, toast, compare & wishlist contexts, chatbot + recommend logic
  index.css       Tailwind + design system
  App.tsx         Router + providers
DOCUMENTATION/    Full project documentation + viva guide
```

## Documentation

See the `DOCUMENTATION/` folder for the full project report, architecture, database design, API docs, chatbot logic, AI recommendation explanation, installation guide, deployment guide, and a 100+ question viva preparation guide.

## Demo Accounts

Sign up via the UI to create a buyer or seller account. To test admin features, an admin role can be set on a profile via SQL. See `DOCUMENTATION/INSTALLATION_GUIDE.md`.
