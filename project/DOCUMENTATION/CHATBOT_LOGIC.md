# Chatbot Logic

The VCS chatbot is a floating assistant (`src/components/Chatbot.tsx`) powered by rule-based natural language understanding (`src/lib/chatbot.ts`). It works entirely offline without any external API key, and is structured so a Gemini/OpenAI call could be dropped in later.

## How it works

1. User types a message or clicks a quick reply.
2. `getChatResponse(message)` normalizes the text to lowercase.
3. A series of regex/keyword checks classify the intent.
4. For data-backed intents, the function queries Supabase for matching cars or mechanics.
5. It returns `{ reply, action?, carSuggestions? }`.
6. The UI renders the reply, optional car suggestion cards, and performs navigation if an action is present.
7. Each message (user + assistant) is persisted to the `chat_messages` table for the logged-in user.

## Supported Intents

| Intent | Trigger examples | Response |
|--------|-----------------|----------|
| Navigation | "go to compare", "open mechanics" | Navigates to the page |
| Mechanic suggestion | "recommend mechanic", "find garage" | Top-rated mechanics list |
| Comparison help | "how to compare", "compare cars" | Instructions + link |
| Feature explanation | "what is ABS", "explain airbag" | Glossary definition |
| Budget search | "under 30 lakh", "below 50 lakh" | Cars within budget |
| Brand search | "show Honda cars" | Cars of that brand |
| Family car | "best family car", "7 seater" | 7+ seat cars |
| Hybrid/EV | "suggest hybrid", "electric" | Electric/hybrid cars |
| SUV | "SUV" | SUVs |
| Best cars | "best car", "top car" | Top-rated cars |
| Greeting | "hi", "hello", "salam" | Welcome message |
| Fallback | anything else | Help with capabilities |

## Quick Replies
`['Best family car', 'SUV under 50 lakh', 'Show Honda cars', 'Suggest hybrid', 'Recommend mechanic', 'I need a car under 30 lakh']`

## Example Queries
- "I need a car under 30 lakh" → returns cheapest cars under Rs 30 Lakh
- "Best family car" → returns 7-seaters
- "Suggest hybrid" → returns EV/hybrid options
- "What is ABS" → returns ABS explanation
- "Recommend mechanic" → returns top mechanics
- "Show Honda cars" → returns Honda listings
- "SUV under 50 lakh" → returns SUVs within budget

## Extensibility
To add Gemini AI: replace `getChatResponse` with a call to a Supabase Edge Function that proxies the Gemini API, falling back to the current rule-based logic on error. The function signature and UI contract stay the same.
