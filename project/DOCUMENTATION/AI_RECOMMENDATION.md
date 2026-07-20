# AI Recommendation System

The recommendation engine (`src/lib/recommend.ts`) scores every approved car against the user's preferences and returns the best matches ranked by compatibility.

## Inputs
| Field | Type | Example |
|-------|------|---------|
| budget | number (PKR) | 5,000,000 |
| fuel | string | Petrol |
| transmission | string | Automatic |
| familySize | number | 4 |
| purpose | enum | daily / family / luxury / sports / business |
| city | string | Lahore |
| bodyType | string (optional) | SUV |

## Scoring Algorithm
Each car starts at **50 points**. Adjustments:

| Criterion | Points | Reason |
|-----------|--------|--------|
| Price ≤ budget | +25 | Within budget |
| Price ≤ 120% budget | +10 | Slightly above, great value |
| Price > 120% budget | -20 | Over budget |
| Fuel matches | +15 | Fuel preference |
| Transmission matches | +10 | Transmission preference |
| Seats ≥ familySize | +12 | Fits family |
| Seats < familySize | -15 | Too small |
| Body type matches | +12 | Body type preference |
| Purpose = luxury & premium brand | +15 | Luxury match |
| Purpose = sports & (Coupe or HP > 200) | +15 | Sporty |
| Purpose = daily & price < 60 Lakh | +10 | Economical |
| Purpose = business & Sedan/SUV | +10 | Professional |
| Rating ≥ 4.5 | +8 | Highly rated |

Final score is clamped to 0–100 and rounded. Only cars scoring **≥ 50** are returned, sorted descending, limited to 6.

## Output
Each result contains:
- `car` — the full car record
- `score` — 0–100 compatibility percentage
- `reasons` — human-readable list of why it matched

The UI displays each result as a `CarCard` with a colored "X% match" badge and the reasons below.

## Why rule-based?
A rule-based scorer is transparent, fast, dependency-free, and works offline — ideal for an FYP. It can be upgraded to a vector/ML model or an LLM call later without changing the UI contract.
