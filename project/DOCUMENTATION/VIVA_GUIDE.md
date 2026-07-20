# Viva Preparation Guide — Virtual Car Showroom (VCS)

## 2-Minute Project Explanation
"VCS is an AI-powered Virtual Car Showroom built as my Final Year Project. It lets users browse a catalogue of cars, filter by brand, fuel, price and more, compare up to three cars side by side, and get AI-based recommendations tailored to their budget and needs. An intelligent chatbot answers car-related questions, suggests cars and mechanics, and helps with navigation. A mechanic locator connects buyers with verified workshops via Google Maps. The platform supports three roles — buyer, seller, and admin — each with their own dashboard. Sellers can list cars pending admin approval. It's built with React, Vite, Tailwind CSS, and Supabase for the backend, database, and authentication, and is fully responsive with dark mode."

## 5-Minute Project Explanation
(Extend the 2-minute version with:) "Starting from the home page, users see an animated hero, brand shortcuts, and featured cars. Clicking a brand opens the catalogue pre-filtered. The catalogue supports instant filtering across seven dimensions plus sorting. Each car has a detail page with an image slider, full specifications, features, pros and cons, an EMI calculator, reviews, and related cars. The compare page lets users add up to three cars and highlights the best value per row. The AI recommendation page takes user preferences — budget, fuel, family size, purpose, city, body type — and scores every car in the database, returning ranked matches with a compatibility percentage and reasons. The chatbot uses rule-based natural language understanding to handle budget searches, brand searches, mechanic suggestions, feature explanations, and navigation. The mechanic locator shows verified mechanics with ratings, hours, and Google Maps links. Authentication is JWT-based with email and password; a database trigger auto-creates a profile with the chosen role. Row Level Security on every table ensures users only access their own data. The admin panel manages car approvals, users, and mechanics. The whole app is lazy-loaded for performance and fully responsive."

## Page-by-Page Explanation
- **Home** (`/`): Hero, stats, brand grid, featured cars, features, CTA.
- **Cars** (`/cars`): Search + filters + sort; reads URL params.
- **Car Detail** (`/cars/:id`): Slider, specs, features, pros/cons, EMI, reviews, related.
- **Compare** (`/compare`): Side-by-side table, best-value highlight.
- **AI Recommend** (`/recommend`): Preference form + ranked matches.
- **Mechanics** (`/mechanics`): Cards with maps links, city filter.
- **About** (`/about`): Project overview.
- **Contact** (`/contact`): Contact form + info.
- **Login/Signup** (`/login`, `/signup`): Auth with role selection.
- **Buyer Dashboard** (`/buyer`): Wishlist, viewed, profile.
- **Seller Dashboard** (`/seller`): Create listings, stats, delete.
- **Admin Dashboard** (`/admin`): Approve cars, users, mechanics.

## Folder Structure Explanation
```
src/
  components/   Reusable UI (Navbar, Footer, CarCard, Chatbot, Layout, Rating)
  pages/        One file per route
  lib/          supabase client, auth/theme/toast/wishlist/compare contexts, chatbot + recommend logic
  index.css     Tailwind + design system
  App.tsx       Providers + lazy router
DOCUMENTATION/  Full docs + this viva guide
```

## Backend Explanation
There is no custom Node.js server. Supabase provides:
- PostgreSQL database (7 tables)
- Auth (email/password, JWT, bcrypt)
- REST API (PostgREST, auto from tables)
- Row Level Security policies

The frontend talks to Supabase via the `@supabase/supabase-js` client. All data access is scoped by RLS.

## Database Explanation
Tables: `profiles`, `cars`, `mechanics`, `reviews`, `wishlist`, `comparisons`, `chat_messages`. All have RLS. A trigger creates a `profiles` row on signup. Indexes on `cars(brand)`, `cars(price)`, `cars(status)`, `mechanics(city)`, `reviews(car_id)`, `chat_messages(user_id, created_at)`.

## API Explanation
Supabase auto-generates REST endpoints for each table. The client uses `.from('table').select()/insert()/update()/delete()` with filters. `maybeSingle()` is used for zero-or-one queries. Auth uses `supabase.auth.signUp/signInWithPassword/signOut`.

## Authentication Explanation
Email/password sign-up stores `full_name` and `role` in user metadata. A PostgreSQL trigger (`handle_new_user`) inserts a `profiles` row on signup. Login returns a JWT. `onAuthStateChange` updates the React context. Protected routes check `user` and `profile.role`. Passwords are hashed with bcrypt by Supabase Auth.

## AI Recommendation Explanation
A scoring algorithm: each car starts at 50 points; points are added/removed based on budget, fuel, transmission, family size, body type, purpose, and rating. Results ≥ 50 are returned ranked with a percentage and reasons. See `AI_RECOMMENDATION.md`.

## Chatbot Explanation
Rule-based NLU: normalizes input, matches keyword/regex patterns for intents (budget, brand, body, mechanic, feature, navigation, greeting), queries Supabase, returns reply + optional car cards + optional navigation action. History persists in `chat_messages`. See `CHATBOT_LOGIC.md`.

## React Explanation
React 18 SPA. Function components with hooks (`useState`, `useEffect`, `useContext`, `useCallback`). Context for global state. React Router for navigation. `React.lazy` + `Suspense` for code splitting. Framer Motion for animations.

## Node.js Explanation
Node.js is the JavaScript runtime used by Vite to build and serve the app. In this project there is no custom Node server — Supabase handles the backend. Node runs the dev server and the production build process.

## Express Explanation
Express is a minimal Node.js web framework for building REST APIs. This project uses Supabase's auto-generated REST API instead of a custom Express server, achieving the same REST functionality without boilerplate. (If asked why: Supabase PostgREST provides CRUD endpoints with RLS out of the box.)

## MySQL Explanation
MySQL is a relational database. This project uses PostgreSQL (via Supabase) instead, which is also relational and supports the same SQL operations plus advanced features like RLS, arrays, and triggers. The schema design maps directly to MySQL if needed.

## JWT Explanation
JSON Web Tokens are an authentication standard. On login, Supabase issues a JWT containing the user's ID and role claims. The token is sent with every Supabase request. RLS policies use `auth.uid()` (decoded from the JWT) to enforce ownership. Tokens expire and are auto-refreshed.

## Google Maps Explanation
Mechanics store latitude and longitude. The locator renders a link to `https://www.google.com/maps?q={lat},{lng}` opening the pinned location. This avoids needing a Maps API key while still providing map integration.

---

## 100+ Viva Questions with Answers

### Project Overview
1. **What is your project about?** An AI-powered virtual car showroom for browsing, comparing, and buying cars with AI recommendations and a chatbot.
2. **Why did you choose this project?** Car buying is fragmented; consolidating listings, comparison, AI, mechanics, and finance into one platform adds real value.
3. **What problem does it solve?** It helps buyers make informed decisions and connects them with verified sellers and mechanics in one place.
4. **Who are the users?** Buyers, sellers, and admins.
5. **What are the main modules?** Catalogue, car detail, compare, AI recommendation, chatbot, mechanic locator, auth, dashboards.
6. **Is it a web app or mobile app?** A responsive web app that works on mobile and desktop.
7. **Is it real-time?** Data is fetched live from the database; the chatbot responds in real time.
8. **How long did it take?** It is a semester-long FYP effort.

### Tech Stack
9. **Which frontend framework?** React with Vite.
10. **Why React?** Component-based, large ecosystem, fast rendering with virtual DOM.
11. **Why Vite?** Fast dev server and optimized builds.
12. **Which language?** TypeScript for type safety.
13. **Which CSS framework?** Tailwind CSS for utility-first styling.
14. **Which animation library?** Framer Motion.
15. **Which router?** React Router DOM.
16. **Which backend?** Supabase (PostgreSQL + Auth + REST).
17. **Why Supabase instead of Node/Express?** It provides auth, REST APIs, and RLS out of the box, reducing boilerplate.
18. **Which database?** PostgreSQL (via Supabase).
19. **Why PostgreSQL over MySQL?** It supports arrays, RLS, and triggers; Supabase manages it.
20. **Which auth?** Supabase Auth with JWT and bcrypt.
21. **Which icons?** Lucide React.
22. **Where do images come from?** Pexels royalty-free images.

### Authentication
23. **How does login work?** Email/password submitted to `supabase.auth.signInWithPassword`, returns a JWT.
24. **How are passwords stored?** Hashed with bcrypt by Supabase Auth — never plain text.
25. **What is JWT?** A signed token carrying user ID and claims, sent with each request.
26. **How do you protect routes?** Check `user` and `profile.role`; redirect unauthorized users.
27. **What roles exist?** Buyer, seller, admin.
28. **How is a profile created?** A database trigger inserts a `profiles` row on signup.
29. **How do you sign out?** `supabase.auth.signOut()` clears the session.
30. **Can a buyer access the admin panel?** No — the route redirects non-admins to home.
31. **How is the session persisted?** Supabase stores it in localStorage and auto-refreshes.
32. **What is `onAuthStateChange`?** A subscription that fires on login/logout/token refresh.

### Database
33. **How many tables?** Seven: profiles, cars, mechanics, reviews, wishlist, comparisons, chat_messages.
34. **What is RLS?** Row Level Security — policies that restrict which rows a user can access.
35. **Why RLS?** So users only see and modify their own data.
36. **How do you enable RLS?** `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`
37. **What does `auth.uid()` return?** The authenticated user's ID.
38. **Why default `user_id` to `auth.uid()`?** So inserts omitting `user_id` still satisfy the INSERT policy.
39. **What is a trigger?** Code that runs automatically on a database event.
40. **Which trigger do you use?** `handle_new_user` — creates a profile after signup.
41. **What is `maybeSingle()`?** Returns `null` on no match instead of throwing.
42. **How are arrays stored?** PostgreSQL `text[]` arrays for features and images.
43. **Which indexes exist?** On cars(brand), cars(price), cars(status), mechanics(city), reviews(car_id), chat_messages(user_id, created_at).
44. **What is a foreign key?** A column referencing another table's primary key for referential integrity.
45. **What is the relationship between cars and reviews?** One car has many reviews.

### Frontend
46. **How do you manage global state?** React Context (Auth, Theme, Wishlist, Compare, Toast).
47. **Why lazy loading?** To reduce initial bundle size and speed up first load.
48. **How do you lazy load?** `React.lazy()` + `Suspense` with a spinner fallback.
49. **How does routing work?** React Router with `<Routes>` and `<Route>`.
50. **How do you pass URL params?** `useParams()` for car id; `useSearchParams()` for filters.
51. **How is dark mode implemented?** A `dark` class on `<html>` toggled by ThemeProvider, persisted in localStorage.
52. **How do animations work?** Framer Motion `motion.div` with `initial`, `animate`, `whileInView`.
53. **How do you handle forms?** Controlled components with `useState`.
54. **How do you show notifications?** A Toast context with auto-dismiss.
55. **What is a reusable component?** One used in multiple places, e.g. `CarCard`.
56. **How is the navbar responsive?** A mobile drawer toggled by state; full menu on large screens.
57. **How do you fetch data?** `useEffect` + `supabase.from(...).select()`.
58. **How do you handle loading states?** A `loading` boolean showing skeletons/spinners.
59. **How do you handle empty states?** Cards with messages and CTAs.
60. **How do you handle errors?** Check the `error` field and show a toast.

### AI Recommendation
61. **How does the recommendation engine work?** Scores each car against user preferences; returns ranked matches.
62. **What inputs does it take?** Budget, fuel, transmission, family size, purpose, city, body type.
63. **What is the base score?** 50 points.
64. **How is budget scored?** +25 if within budget, +10 if within 120%, -20 if over.
65. **How is family size scored?** +12 if seats ≥ family size, -15 if not.
66. **What is the minimum score to show?** 50.
67. **How many results are returned?** Up to 6.
68. **Why rule-based?** Transparent, fast, offline, easy to defend in a viva.
69. **How could you improve it?** Use a vector model or LLM for semantic matching.

### Chatbot
70. **How does the chatbot work?** Rule-based NLU: normalize input, match intents, query DB, return reply.
71. **What intents does it support?** Budget search, brand search, body type, mechanic, feature, comparison, navigation, greeting.
72. **How does it navigate?** Returns an action object with a path; the UI navigates.
73. **How does it show cars?** Returns `carSuggestions` rendered as clickable cards.
74. **How is chat history saved?** In the `chat_messages` table per user.
75. **What if Gemini API is unavailable?** It uses rule-based responses (always available).
76. **How would you add Gemini?** Replace `getChatResponse` with an Edge Function call, fallback to rules.
77. **What are quick replies?** Predefined chips for common queries.
78. **How is typing animation done?** A bouncing dots indicator shown while waiting.

### Compare
79. **How many cars can you compare?** Up to 3.
80. **How are cars added?** The Compare button on any CarCard.
81. **Where is the compare state stored?** In the CompareProvider context (in-memory).
82. **How are differences highlighted?** The best value per row is highlighted green.

### Mechanic Locator
83. **How are mechanics stored?** In the `mechanics` table with lat/lng.
84. **How do maps work?** A link to Google Maps using the stored coordinates.
85. **Can you filter by city?** Yes, via a city dropdown.
86. **Are mechanics verified?** Yes, a `verified` boolean flag.

### Car Details
87. **What does the car detail page show?** Slider, specs, features, pros/cons, EMI, reviews, related cars.
88. **How is the EMI calculated?** Standard amortization formula with principal, monthly rate, and months.
89. **Can users leave reviews?** Yes, logged-in users can submit a rating and comment.
90. **How are related cars chosen?** Same brand, excluding the current car.

### Seller Dashboard
91. **What can a seller do?** Create listings, view stats, delete listings.
92. **What happens when a seller creates a listing?** It is saved with status `pending`.
93. **Who approves listings?** The admin.
94. **Can a seller edit a listing?** The current version supports delete; edit can be added.

### Admin Dashboard
95. **What can an admin do?** View stats, approve/reject cars, view users, view mechanics.
96. **How does approval work?** An "Approve" button updates the car status to `approved`.
97. **Can an admin delete any car?** Yes, RLS allows admins to delete any car.

### Security
98. **How is data secured?** RLS policies on every table.
99. **What does `TO authenticated` mean?** Only logged-in users can use that policy.
100. **What does `TO anon, authenticated` mean?** Both unauthenticated and authenticated users — used for public reads.
101. **Why not `FOR ALL` policies?** Best practice is separate per-verb policies (SELECT/INSERT/UPDATE/DELETE).
102. **How are passwords protected?** bcrypt hashing by Supabase Auth.
103. **Is the anon key safe to expose?** Yes — it only allows what RLS permits.

### Performance
104. **How do you optimize performance?** Lazy loading, code splitting, optimized images, indexes.
105. **What is code splitting?** Splitting the bundle so pages load on demand.
106. **Why indexes?** Faster lookups on filtered columns.

### Deployment
107. **How do you deploy?** `npm run build` then host `dist/` on any static host.
108. **Where is the database hosted?** Supabase cloud.
109. **What env vars are needed?** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.

### Testing
110. **How did you test?** Build passes, typecheck passes, manual testing of all flows.
111. **Are there broken links?** No — every route is connected.
112. **Does every button work?** Yes — each performs a meaningful action or shows feedback.

### Future Work
113. **What would you add next?** Real payments, 360° viewers, push notifications, a mobile app, Gemini AI.
114. **How would you scale?** Add caching, CDN, more indexes, read replicas.

### HR-Style Questions
115. **What did you learn?** Full-stack architecture, RLS, context state management, AI heuristics.
116. **What was the hardest part?** Designing RLS policies that allow public reads but private writes.
117. **How did you manage your time?** Built the schema first, then core pages, then dashboards, then docs.
118. **Did you work alone or in a team?** (Answer per your situation.)
119. **Why should we hire you?** I can design and build full-stack features end to end with attention to security and UX.

### Common Examiner Questions
120. **Explain your database schema.** (See DATABASE_DESIGN.md.)
121. **Explain your folder structure.** (See above.)
122. **Explain the chatbot.** (See CHATBOT_LOGIC.md.)
123. **Explain the recommendation engine.** (See AI_RECOMMENDATION.md.)
124. **Explain authentication.** (See above.)
125. **Explain RLS.** (See above.)
126. **Explain JWT.** (See above.)
127. **Explain how a page loads.** Router matches the URL, lazy-loads the page, fetches data in useEffect, renders.

### Possible Improvements
- Integrate a real LLM for the chatbot
- Add real payment processing
- Add actual 360° image viewers
- Add push notifications and email alerts
- Build a companion mobile app
- Add multi-language support
- Add advanced analytics for admins
