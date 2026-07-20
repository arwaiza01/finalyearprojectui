# Project Report — Virtual Car Showroom (VCS)

## Abstract
The Virtual Car Showroom (VCS) is an AI-powered web application that digitizes the car buying experience. It allows users to browse a large catalogue of cars, compare multiple vehicles, receive AI-based recommendations, interact with an intelligent chatbot, and locate verified mechanics. The platform supports three user roles — buyer, seller, and admin — each with dedicated dashboards. The system is built with React, Vite, Tailwind CSS, and Supabase (PostgreSQL, Auth, REST APIs), and is fully responsive and production-ready.

## Introduction
Buying a car is a major decision involving research, comparison, financing, and trust in sellers and mechanics. Traditional showrooms are limited by location and inventory. VCS brings the entire experience online with AI assistance, giving buyers tools to make informed decisions and giving sellers a platform to reach buyers directly.

## Problem Statement
Existing car platforms are often fragmented — listing sites, mechanic directories, and finance calculators live separately. Buyers struggle to compare options, get personalized recommendations, or find trusted mechanics. VCS consolidates these into one intelligent platform.

## Existing System
Current platforms (PakWheels, CarDekho, Cars.com) offer listings and some comparison, but lack integrated AI recommendations, an intelligent chatbot, mechanic locator, and finance tools in a single cohesive experience.

## Proposed System
VCS provides:
- A unified catalogue with advanced filtering
- AI recommendation engine
- AI chatbot for car/mechanic/feature queries
- Side-by-side comparison
- Mechanic locator with maps
- EMI / finance calculator
- Role-based dashboards (buyer, seller, admin)
- JWT authentication with role-based access control

## Objectives
1. Provide a searchable, filterable car catalogue
2. Help users choose cars with AI recommendations
3. Assist users with an intelligent chatbot
4. Enable comparison of up to 3 cars
5. Connect buyers with verified mechanics
6. Provide finance planning tools
7. Support seller listings with admin approval workflow
8. Deliver a responsive, production-ready UI

## Scope
VCS covers browsing, comparison, recommendation, chatbot assistance, mechanic discovery, finance estimation, and role-based dashboards. It does not handle actual payment processing or physical delivery.

## Functional Requirements
- User registration and login (buyer/seller)
- Admin role management
- Car CRUD by sellers, approval by admin
- Car search and filtering
- Car comparison
- AI recommendation based on user preferences
- Chatbot for queries
- Mechanic listing and search
- Reviews and ratings on cars
- Wishlist management
- EMI calculation
- Profile management

## Non-Functional Requirements
- Responsive design (mobile, tablet, desktop)
- Fast page loads via code splitting and lazy loading
- Secure authentication with JWT
- Row Level Security on all database tables
- Dark mode support
- Accessible, readable UI with proper contrast
- Clean, maintainable, reusable code

## Technologies Used
| Purpose | Technology |
|--------|-----------|
| UI Framework | React 18 |
| Build Tool | Vite |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| Routing | React Router DOM |
| Backend & DB | Supabase (PostgreSQL) |
| Auth | Supabase Auth (JWT, bcrypt password hashing) |
| Icons | Lucide React |
| Images | Pexels |

## System Architecture
VCS is a client-side rendered SPA talking to Supabase:
- **Frontend (React)** renders UI, manages state via contexts (Auth, Theme, Wishlist, Compare, Toast).
- **Supabase Auth** issues JWT tokens for email/password sign-in.
- **Supabase PostgreSQL** stores all data with Row Level Security policies enforcing ownership and role checks.
- **Supabase REST API** (auto-generated from PostgREST) is consumed via the `@supabase/supabase-js` client.
- The **AI chatbot** and **recommendation engine** run client-side using rule-based logic over live database queries.

## Database Design
See `DATABASE_DESIGN.md` for full schema. Key tables: `profiles`, `cars`, `mechanics`, `reviews`, `wishlist`, `comparisons`, `chat_messages`.

## User Modules

### Buyer Module
- Browse and filter cars
- View car details, reviews, EMI
- Wishlist cars
- Compare cars
- Get AI recommendations
- Chat with AI assistant
- Leave reviews
- View personal dashboard

### Seller Module
- Sign up as seller
- Create car listings (pending admin approval)
- View listing statistics
- Delete listings
- View approved/pending/sold counts

### Admin Module
- View platform statistics
- Approve/reject car listings
- Manage users
- View mechanics
- System status overview

### AI Recommendation Module
Takes user inputs (budget, fuel, transmission, family size, purpose, city, body type) and scores each car in the database. Score starts at 50 and is adjusted by matching criteria. Top matches (score >= 50) are returned ranked with a compatibility percentage and reasons.

### Chatbot Module
A floating assistant using rule-based natural language understanding. It parses keywords for budget, brand, body type, mechanic, feature, and navigation intents, queries the database, and returns text + car suggestion cards. Chat history persists per user in `chat_messages`.

### Google Maps Integration
Mechanic records store latitude/longitude. The locator renders "View on Google Maps" links opening the pinned location.

## API Design
See `API_DOCUMENTATION.md`. Supabase exposes REST endpoints per table; the frontend uses the typed JS client.

## Folder Structure
See `README.md`.

## Testing
- Build passes (`npm run build`)
- Type checking passes (`npm run typecheck`)
- All routes connected, no dead links
- Filters, search, compare, wishlist, chatbot, dashboards functional
- Responsive across breakpoints

## Challenges
- Adapting a Node/Express/MySQL spec to Supabase while preserving all features
- Designing RLS policies that allow public reads but owner-scoped writes
- Building a useful rule-based chatbot without an external LLM key
- Scoring recommendations meaningfully with simple heuristics

## Future Enhancements
- Integrate Gemini/OpenAI API for the chatbot
- Real payment / checkout integration
- 360° actual image viewers
- Push notifications
- Mobile app
- Multi-language support
- Advanced analytics dashboard

## Conclusion
VCS delivers a complete, production-style car showroom experience with AI features, role-based access, and clean architecture. It demonstrates full-stack competence and is ready for university demonstration and viva.
