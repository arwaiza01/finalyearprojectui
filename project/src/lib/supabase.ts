import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type Car = {
  id: string;
  seller_id: string | null;
  brand: string;
  model: string;
  variant: string | null;
  year: number;
  mileage: string | null;
  fuel: string | null;
  transmission: string | null;
  engine: string | null;
  horsepower: string | null;
  torque: string | null;
  color: string | null;
  body_type: string | null;
  top_speed: string | null;
  seats: number | null;
  price: number;
  dealer: string | null;
  description: string | null;
  features: string[] | null;
  rating: number;
  status: 'pending' | 'approved' | 'sold' | 'rejected';
  image_url: string | null;
  images: string[] | null;
  created_at: string;
};

export type Mechanic = {
  id: string;
  name: string;
  experience: number | null;
  specialization: string | null;
  rating: number;
  phone: string | null;
  email: string | null;
  workshop_address: string | null;
  city: string | null;
  lat: number | null;
  lng: number | null;
  availability: string | null;
  image_url: string | null;
  verified: boolean;
};

export type Review = {
  id: string;
  car_id: string;
  user_id: string | null;
  user_name: string | null;
  rating: number;
  comment: string | null;
  created_at: string;
};

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  role: 'buyer' | 'seller' | 'admin';
  phone: string | null;
  avatar_url: string | null;
  city: string | null;
  created_at: string;
};

export const formatPKR = (n: number) =>
  'Rs ' + n.toLocaleString('en-PK');

export const formatPKRShort = (n: number) => {
  if (n >= 10000000) return 'Rs ' + (n / 10000000).toFixed(2) + ' Crore';
  if (n >= 100000) return 'Rs ' + (n / 100000).toFixed(2) + ' Lakh';
  return 'Rs ' + n.toLocaleString('en-PK');
};
