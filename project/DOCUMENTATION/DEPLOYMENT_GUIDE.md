# Deployment Guide

## Option 1 — Bolt (recommended)
The project is built for Bolt's hosted environment. The dev server runs automatically and the production build is generated with `npm run build`.

## Option 2 — Static hosting (Vercel / Netlify / Cloudflare Pages)
1. Run `npm run build` — outputs to `dist/`.
2. Deploy `dist/` to any static host.
3. Set environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` on the host.
4. Configure SPA fallback: all routes should redirect to `/index.html` (Vercel and Netlify do this automatically for Vite projects).

## Option 3 — Self-hosted (Node preview)
```bash
npm run build
npm run preview -- --host
```

## Supabase
The Supabase project is already provisioned. No backend deployment is needed — Supabase hosts the database, auth, and REST API.

## Environment Variables
| Variable | Purpose |
|----------|---------|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon public key |

These are read at build time (Vite inlines them). Re-run `npm run build` after changing them.

## Post-Deployment Checklist
- [ ] Sign-up and login work
- [ ] Cars load on the catalogue page
- [ ] Filters apply correctly
- [ ] Compare page adds/removes cars
- [ ] AI Recommendation returns matches
- [ ] Chatbot responds to queries
- [ ] Mechanic locator shows mechanics with map links
- [ ] Seller can create a listing
- [ ] Admin can approve listings
- [ ] Dark mode toggles
- [ ] Responsive on mobile
