import { supabase, Car } from './supabase';

export type RecommendInput = {
  budget: number; // in PKR
  fuel: string;
  transmission: string;
  familySize: number;
  purpose: 'luxury' | 'sports' | 'daily' | 'business';
  city: string;
  bodyType: string;
};

export type Recommendation = {
  car: Car;
  score: number; // 0-100
  reasons: string[];
};

export async function recommendCars(input: RecommendInput): Promise<Recommendation[]> {
  const { data } = await supabase.from('cars').select('*').eq('status', 'approved');
  const cars = (data ?? []) as Car[];

  const results: Recommendation[] = cars.map((car) => {
    let score = 50;
    const reasons: string[] = [];

    // Budget (within 120% of budget scores high)
    if (car.price <= input.budget) {
      score += 25;
      reasons.push('Within your budget');
    } else if (car.price <= input.budget * 1.2) {
      score += 10;
      reasons.push('Slightly above budget but great value');
    } else {
      score -= 20;
    }

    // Fuel
    if (car.fuel && car.fuel.toLowerCase().includes(input.fuel.toLowerCase())) {
      score += 15;
      reasons.push(`Matches your ${input.fuel} preference`);
    }

    // Transmission
    if (car.transmission && car.transmission.toLowerCase().includes(input.transmission.toLowerCase())) {
      score += 10;
      reasons.push(`${input.transmission} transmission as preferred`);
    }

    // Family size
    if (car.seats && car.seats >= input.familySize) {
      score += 12;
      reasons.push(`Seats ${car.seats} — fits your family of ${input.familySize}`);
    } else if (car.seats && car.seats < input.familySize) {
      score -= 15;
    }

    // Body type
    if (input.bodyType && car.body_type === input.bodyType) {
      score += 12;
      reasons.push(`${car.body_type} body type as requested`);
    }

    // Purpose
    if (input.purpose === 'luxury' && ['BMW', 'Mercedes', 'Audi', 'Lexus', 'Tesla'].includes(car.brand)) {
      score += 15;
      reasons.push('Premium luxury brand');
    }
    if (input.purpose === 'sports' && (car.body_type === 'Coupe' || (car.horsepower && parseInt(car.horsepower) > 200))) {
      score += 15;
      reasons.push('Sporty performance');
    }
    if (input.purpose === 'daily' && car.price < 6000000) {
      score += 10;
      reasons.push('Economical for daily use');
    }
    if (input.purpose === 'business' && ['Sedan', 'SUV'].includes(car.body_type ?? '')) {
      score += 10;
      reasons.push('Professional appearance');
    }

    // Rating bonus
    if (car.rating >= 4.5) {
      score += 8;
      reasons.push(`Highly rated (${car.rating}★)`);
    }

    score = Math.max(0, Math.min(100, Math.round(score)));
    return { car, score, reasons };
  });

  return results.filter((r) => r.score >= 50).sort((a, b) => b.score - a.score).slice(0, 6);
}
