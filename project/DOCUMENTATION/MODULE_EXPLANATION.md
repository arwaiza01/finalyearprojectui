# Module Explanation

## 1. Home Module
Landing page with hero animation, brand shortcuts, featured listings, feature highlights, and a call-to-action. Sets the premium tone for the rest of the app.

## 2. Car Catalogue Module
Full listing of approved cars with:
- Free-text search (brand/model/variant)
- Sidebar filters: brand, body type, fuel, transmission, price range, year, color
- Sorting: newest, price asc/desc, popularity
- URL query param sync for brand and body type (deep-linkable)
- Instant filtering (no page reload)

## 3. Car Detail Module
Single car view with:
- Image slider with thumbnails
- 360° view placeholder
- Specs grid (mileage, fuel, transmission, HP, engine, seats, color, body)
- Description + features badges
- Pros / cons lists
- Dealer info card
- EMI / finance calculator (down payment, rate, tenure → monthly EMI, total interest, total payable)
- Reviews (read + write, star rating)
- Related cars from the same brand
- Actions: wishlist, compare, book test drive, contact seller

## 4. Compare Module
Side-by-side table of up to 3 cars. Highlights the best value per row (e.g., lowest price, newest year). Add cars via the Compare button on any CarCard; remove from the table; "add car" slot links to the catalogue.

## 5. AI Recommendation Module
Form capturing budget, fuel, transmission, family size, purpose, city, body type. On submit, the engine scores all approved cars and returns ranked matches with a compatibility percentage and human-readable reasons.

## 6. Chatbot Module
Floating assistant (bottom-left) with:
- Typing animation
- Quick reply chips
- Scrollable message history
- Car suggestion cards (clickable → car detail)
- Navigation actions (opens pages)
- Chat history persistence to Supabase for logged-in users
- Rule-based NLU covering budget, brand, body type, mechanic, feature, comparison, and navigation intents

## 7. Mechanic Locator Module
Cards of verified mechanics with photo, specialization, experience, rating, contact, workshop address, availability, and a "View on Google Maps" link using stored lat/lng. Filter by city and search by name/specialization.

## 8. Authentication Module
- Email/password sign-up with role selection (buyer/seller)
- Login
- JWT session managed by Supabase Auth
- Auto profile creation via database trigger
- Protected routes (buyer/seller/admin dashboards redirect unauthorized users)
- Sign-out

## 9. Buyer Dashboard Module
- Stats (wishlist count, viewed, comparisons, pending requests)
- Tabs: Wishlist, Recently Viewed, Profile
- Wishlist shows saved cars as CarCards
- Profile shows account details

## 10. Seller Dashboard Module
- Stats (total, pending, approved, sold, revenue)
- Add-car form (brand, model, variant, year, price, specs, features, image URL)
- New listings created with status `pending` (awaiting admin approval)
- List of own cars with status badge and delete action

## 11. Admin Dashboard Module
- Stats (users, cars, pending, mechanics, revenue)
- Tabs: Overview, Cars, Users, Mechanics
- Overview: recent activity + system status
- Cars: approve pending listings, delete any car
- Users: table of all profiles
- Mechanics: grid of all mechanics

## 12. Support Modules
- **Theme** — dark/light with persistence
- **Toast** — transient notifications
- **Wishlist** — per-user saved cars
- **Compare** — in-memory comparison tray
