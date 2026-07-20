import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, GitCompare, Gauge, Fuel, Settings } from 'lucide-react';
import { Car, formatPKRShort } from '../lib/supabase';
import { useWishlist } from '../lib/wishlist';
import { useCompare } from '../lib/compare';
import { Rating } from './Rating';

export function CarCard({ car, index = 0 }: { car: Car; index?: number }) {
  const { has, toggle } = useWishlist();
  const { has: inCompare, add, remove } = useCompare();
  const wished = has(car.id);
  const comparing = inCompare(car.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
      className="card overflow-hidden group hover:shadow-xl transition-shadow"
    >
      <div className="relative h-48 overflow-hidden bg-gray-100 dark:bg-gray-800">
        <Link to={`/cars/${car.id}`}>
          <img
            src={car.image_url ?? ''}
            alt={`${car.brand} ${car.model}`}
            loading="lazy"
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="badge bg-brand-600 text-white">{car.year}</span>
          {car.status === 'sold' && <span className="badge bg-gray-800 text-white">Sold</span>}
        </div>
        <button
          onClick={() => toggle(car.id)}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur ${wished ? 'bg-brand-600 text-white' : 'bg-white/80 dark:bg-gray-900/80 text-gray-700 dark:text-gray-200'}`}
          aria-label="Toggle wishlist"
        >
          <Heart size={16} className={wished ? 'fill-current' : ''} />
        </button>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link to={`/cars/${car.id}`} className="font-display font-semibold text-lg hover:text-brand-600 transition">
              {car.brand} {car.model}
            </Link>
            <p className="text-sm text-gray-500 dark:text-gray-400">{car.variant}</p>
          </div>
          <Rating value={car.rating} />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-gray-400">
          <span className="flex items-center gap-1"><Fuel size={14} /> {car.fuel}</span>
          <span className="flex items-center gap-1"><Settings size={14} /> {car.transmission}</span>
          <span className="flex items-center gap-1"><Gauge size={14} /> {car.mileage}</span>
          <span className="flex items-center gap-1">{car.body_type}</span>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Price</p>
            <p className="font-display font-bold text-lg text-brand-600 dark:text-brand-400">{formatPKRShort(car.price)}</p>
          </div>
          <button
            onClick={() => (comparing ? remove(car.id) : add({ id: car.id, brand: car.brand, model: car.model, image_url: car.image_url, price: car.price }))}
            className={`btn-outline text-sm py-2 ${comparing ? 'bg-accent-50 text-accent-700 border-accent-200 dark:bg-accent-900/30' : ''}`}
          >
            <GitCompare size={14} /> {comparing ? 'Added' : 'Compare'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
