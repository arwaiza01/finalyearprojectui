import { supabase, Car, formatPKRShort } from './supabase';

export type ChatResponse = {
  reply: string;
  action?: { type: 'navigate'; path: string };
  carSuggestions?: Car[];
};

const quickReplies = [
  'Best family car',
  'SUV under 50 lakh',
  'Show Honda cars',
  'Suggest hybrid',
  'Recommend mechanic',
  'I need a car under 30 lakh',
];

const normalize = (s: string) => s.toLowerCase().trim();

export async function getChatResponse(message: string): Promise<ChatResponse> {
  const q = normalize(message);

  // Navigation help
  if (/(how|where|navigate|go to|open|find page).*(home|cars|compare|mechanic|recommend|seller|buyer|admin|login|signup|about|contact)/.test(q)) {
    if (q.includes('compare')) return { reply: 'Opening the Compare Cars page where you can compare up to 3 cars side by side.', action: { type: 'navigate', path: '/compare' } };
    if (q.includes('mechanic')) return { reply: 'Opening the Mechanic Locator so you can find verified mechanics near you.', action: { type: 'navigate', path: '/mechanics' } };
    if (q.includes('recommend')) return { reply: 'Opening the AI Recommendation tool to find your dream car.', action: { type: 'navigate', path: '/recommend' } };
    if (q.includes('home')) return { reply: 'Taking you to the home page.', action: { type: 'navigate', path: '/' } };
    if (q.includes('car')) return { reply: 'Opening the full car catalogue with filters.', action: { type: 'navigate', path: '/cars' } };
    if (q.includes('login') || q.includes('signup')) return { reply: 'Opening the login page.', action: { type: 'navigate', path: '/login' } };
    if (q.includes('about')) return { reply: 'Opening the About page.', action: { type: 'navigate', path: '/about' } };
    if (q.includes('contact')) return { reply: 'Opening the Contact page.', action: { type: 'navigate', path: '/contact' } };
  }

  // Mechanic suggestion
  if (/(mechanic|workshop|garage|repair|service center)/.test(q)) {
    const { data } = await supabase.from('mechanics').select('*').order('rating', { ascending: false }).limit(3);
    const list = (data ?? []) as any[];
    if (list.length === 0) return { reply: 'No mechanics found in the database yet.', action: { type: 'navigate', path: '/mechanics' } };
    const lines = list.map((m) => `• ${m.name} — ${m.specialization}, ${m.experience} yrs, ⭐ ${m.rating} (${m.city})`).join('\n');
    return { reply: `Here are top-rated verified mechanics:\n${lines}\n\nOpen the Mechanic Locator for full details and map locations.`, action: { type: 'navigate', path: '/mechanics' } };
  }

  // Comparison help
  if (/(compare|comparison|vs|versus)/.test(q)) {
    return { reply: 'You can compare up to 3 cars side by side on the Compare page. Add cars using the Compare button on any car card, then open Compare to see price, specs, features and differences highlighted.', action: { type: 'navigate', path: '/compare' } };
  }

  // Feature explanation
  if (/\b(abs|airbag|cruise control|sunroof|what is)\b/.test(q)) {
    const glossary: Record<string, string> = {
      abs: 'ABS (Anti-lock Braking System) prevents wheels from locking during hard braking, so you keep steering control. It is a key safety feature on modern cars.',
      airbag: 'Airbags are cushions that inflate instantly during a crash to protect occupants from hitting hard surfaces. Most modern cars have front and side airbags.',
      'cruise control': 'Cruise control keeps the car at a steady speed without you pressing the accelerator. Adaptive cruise control also adjusts speed to maintain distance from the car ahead.',
      sunroof: 'A sunroof is an openable panel in the roof that lets in light and fresh air. A panoramic sunroof covers a larger area for a more open feel.',
    };
    for (const key of Object.keys(glossary)) {
      if (q.includes(key)) return { reply: glossary[key] };
    }
  }

  // Budget-based search: "under 30 lakh", "below 50 lakh"
  const budgetMatch = q.match(/(under|below|within|less than)\s*(\d+)\s*(lakh|crore|million)/);
  if (budgetMatch) {
    let limit = parseInt(budgetMatch[2], 10);
    if (budgetMatch[3] === 'lakh') limit *= 100000;
    else if (budgetMatch[3] === 'crore') limit *= 10000000;
    else if (budgetMatch[3] === 'million') limit *= 1000000;
    let query = supabase.from('cars').select('*').eq('status', 'approved').lte('price', limit).order('price', { ascending: true }).limit(6);
    if (q.includes('suv')) query = query.eq('body_type', 'SUV');
    if (q.includes('sedan')) query = query.eq('body_type', 'Sedan');
    if (q.includes('hatchback')) query = query.eq('body_type', 'Hatchback');
    const { data } = await query;
    const cars = (data ?? []) as Car[];
    if (cars.length === 0) return { reply: `I couldn't find cars under ${formatPKRShort(limit)}. Try increasing your budget.` };
    const lines = cars.map((c) => `• ${c.brand} ${c.model} — ${formatPKRShort(c.price)}`).join('\n');
    return { reply: `Cars under ${formatPKRShort(limit)}:\n${lines}`, carSuggestions: cars, action: { type: 'navigate', path: '/cars' } };
  }

  // Brand-specific: "show honda cars"
  const brands = ['toyota', 'honda', 'suzuki', 'hyundai', 'kia', 'mg', 'bmw', 'audi', 'mercedes', 'tesla', 'nissan', 'lexus', 'ford'];
  const brand = brands.find((b) => q.includes(b));
  if (brand && /(show|list|find|cars|models)/.test(q)) {
    const { data } = await supabase
      .from('cars')
      .select('*')
      .eq('status', 'approved')
      .ilike('brand', brand.charAt(0).toUpperCase() + brand.slice(1))
      .limit(6);
    const cars = (data ?? []) as Car[];
    if (cars.length === 0) return { reply: `No ${brand} cars found right now.` };
    return { reply: `Here are ${brand.charAt(0).toUpperCase() + brand.slice(1)} cars available:`, carSuggestions: cars, action: { type: 'navigate', path: `/cars?brand=${brand}` } };
  }

  // Family car
  if (/(family|7 seater|kids|spacious)/.test(q)) {
    const { data } = await supabase.from('cars').select('*').eq('status', 'approved').gte('seats', 7).order('rating', { ascending: false }).limit(5);
    const cars = (data ?? []) as Car[];
    if (cars.length === 0) return { reply: 'No 7-seater family cars found right now.' };
    return { reply: 'Best family cars (7+ seats):', carSuggestions: cars };
  }

  // Hybrid / electric
  if (/(hybrid|electric|ev)/.test(q)) {
    const { data } = await supabase.from('cars').select('*').eq('status', 'approved').ilike('fuel', '%lectric%').limit(5);
    const cars = (data ?? []) as Car[];
    if (cars.length === 0) return { reply: 'We currently list the Tesla Model 3 as our electric option. Ask me about it!' };
    return { reply: 'Electric / hybrid options:', carSuggestions: cars };
  }

  // SUV
  if (/\bsuv\b/.test(q)) {
    const { data } = await supabase.from('cars').select('*').eq('status', 'approved').eq('body_type', 'SUV').order('rating', { ascending: false }).limit(5);
    const cars = (data ?? []) as Car[];
    return { reply: 'Top SUVs available:', carSuggestions: cars, action: { type: 'navigate', path: '/cars?body=SUV' } };
  }

  // Best car overall
  if (/(best|top|recommend).*(car|vehicle)/.test(q)) {
    const { data } = await supabase.from('cars').select('*').eq('status', 'approved').order('rating', { ascending: false }).limit(5);
    const cars = (data ?? []) as Car[];
    return { reply: 'Here are our top-rated cars:', carSuggestions: cars };
  }

  // Greeting
  if (/^(hi|hello|hey|salam|assalam)/.test(q)) {
    return { reply: "Hello! I'm VCS Assistant. I can help you find cars, suggest mechanics, explain features, compare cars, and navigate the site. Try: 'SUV under 50 lakh' or 'Best family car'." };
  }

  // Default
  return {
    reply:
      "I can help with: car suggestions by budget/brand/body type, mechanic recommendations, feature explanations (ABS, airbags), comparison help, and site navigation. Try asking 'Show Honda cars', 'SUV under 50 lakh', or 'Recommend mechanic'.",
  };
}

export { quickReplies };
