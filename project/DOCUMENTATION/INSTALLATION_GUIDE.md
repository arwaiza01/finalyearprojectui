# Installation Guide

## Prerequisites
- Node.js 18+
- npm

## Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment variables**
   The `.env` file is pre-populated with Supabase credentials:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
   No manual configuration needed.

3. **Database**
   The schema and seed data are already applied via Supabase migrations. Tables: `profiles`, `cars`, `mechanics`, `reviews`, `wishlist`, `comparisons`, `chat_messages`.

4. **Run the dev server**
   ```bash
   npm run dev
   ```
   The app runs at the URL shown in the terminal.

5. **Build for production**
   ```bash
   npm run build
   npm run preview
   ```

6. **Type check**
   ```bash
   npm run typecheck
   ```

## Creating an Admin Account
1. Sign up normally (role defaults to `buyer`).
2. In the Supabase SQL editor, run:
   ```sql
   UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';
   ```
3. Log out and log back in. The Admin Panel link appears in the navbar.

## Creating a Seller Account
Choose "Sell cars" on the sign-up page. The Seller Dashboard becomes available.

## Seeding Additional Data
Use the Supabase SQL editor to insert more cars or mechanics. See `DATABASE_DESIGN.md` for table structures.
