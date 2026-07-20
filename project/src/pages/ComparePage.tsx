import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GitCompare, X, ArrowRight, Check, Minus } from 'lucide-react';
import { supabase, Car, formatPKRShort } from '../lib/supabase';
import { useCompare } from '../lib/compare';

export function ComparePage() {
  const { items, remove, clear } = useCompare();
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (items.length === 0) {
      setCars([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase.from('cars').select('*').in('id', items.map((i) => i.id)).then(({ data }) => {
      setCars((data ?? []) as Car[]);
      setLoading(false);
    });
  }, [items]);

  const rows: { label: string; get: (c: Car) => string | number | null; highlight?: (vals: (string | number | null)[]) => number | null }[] = [
    { label: 'Price', get: (c) => formatPKRShort(c.price), highlight: (v) => { const i = v.findIndex((x) => typeof x === 'string' && x.includes('Rs')); return i >= 0 ? i : null; } },
    { label: 'Year', get: (c) => c.year, highlight: (v) => v.reduce<number | null>((min, x, i, arr) => (min === null ? i : (x as number) > (arr[min] as number) ? i : min), null) },
    { label: 'Mileage', get: (c) => c.mileage },
    { label: 'Fuel', get: (c) => c.fuel },
    { label: 'Transmission', get: (c) => c.transmission },
    { label: 'Engine', get: (c) => c.engine },
    { label: 'Horsepower', get: (c) => c.horsepower },
    { label: 'Torque', get: (c) => c.torque },
    { label: 'Top Speed', get: (c) => c.top_speed },
    { label: 'Seats', get: (c) => c.seats },
    { label: 'Body Type', get: (c) => c.body_type },
    { label: 'Color', get: (c) => c.color },
    { label: 'Rating', get: (c) => `${c.rating} ★` },
    { label: 'Dealer', get: (c) => c.dealer },
  ];

  return (
    <div className="container-app py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-3xl flex items-center gap-2">
            <GitCompare className="text-brand-600" /> Compare Cars
          </h1>
          <p className="text-gray-500 mt-1">Compare up to 3 cars side by side</p>
        </div>
        {items.length > 0 && <button onClick={clear} className="btn-outline text-sm">Clear all</button>}
      </div>

      {loading ? (
        <div className="card h-64 animate-pulse bg-gray-100 dark:bg-gray-800" />
      ) : items.length === 0 ? (
        <div className="card p-12 text-center">
          <GitCompare size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 mb-4">No cars added to compare yet.</p>
          <p className="text-sm text-gray-400 mb-6">Use the Compare button on any car card to add it here.</p>
          <Link to="/cars" className="btn-primary">Browse Cars <ArrowRight size={16} /></Link>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[600px]">
            <thead>
              <tr>
                <th className="text-left p-4 w-40">Specification</th>
                {cars.map((c) => (
                  <th key={c.id} className="p-4 align-top">
                    <div className="relative">
                      <button onClick={() => remove(c.id)} className="absolute -top-2 -right-2 bg-brand-600 text-white rounded-full p-1 hover:bg-brand-700">
                        <X size={12} />
                      </button>
                      <Link to={`/cars/${c.id}`}>
                        <div className="h-32 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 mb-3">
                          <img src={c.image_url ?? ''} alt={c.model} className="h-full w-full object-cover" />
                        </div>
                      </Link>
                      <Link to={`/cars/${c.id}`} className="font-display font-semibold hover:text-brand-600">
                        {c.brand} {c.model}
                      </Link>
                      <p className="text-xs text-gray-500">{c.variant}</p>
                    </div>
                  </th>
                ))}
                {cars.length < 3 && (
                  <th className="p-4">
                    <Link to="/cars" className="card border-dashed border-2 h-32 flex items-center justify-center text-gray-400 hover:text-brand-600 hover:border-brand-500">
                      <span className="text-sm">+ Add car</span>
                    </Link>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => {
                const vals = cars.map(row.get);
                const bestIdx = row.highlight ? row.highlight(vals) : -1;
                return (
                  <tr key={row.label} className={ri % 2 === 0 ? 'bg-gray-50 dark:bg-gray-900/50' : ''}>
                    <td className="p-4 font-medium text-sm text-gray-600 dark:text-gray-400">{row.label}</td>
                    {vals.map((v, ci) => (
                      <td key={ci} className={`p-4 text-sm ${bestIdx === ci ? 'bg-emerald-50 dark:bg-emerald-900/20 font-semibold text-emerald-700 dark:text-emerald-400' : ''}`}>
                        <span className="flex items-center gap-1">
                          {bestIdx === ci && <Check size={14} className="text-emerald-600" />}
                          {v ?? <Minus size={14} className="text-gray-300" />}
                        </span>
                      </td>
                    ))}
                    {cars.length < 3 && <td />}
                  </tr>
                );
              })}
              <tr>
                <td className="p-4 font-medium text-sm text-gray-600">Features</td>
                {cars.map((c) => (
                  <td key={c.id} className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {(c.features ?? []).slice(0, 6).map((f) => (
                        <span key={f} className="badge bg-gray-100 dark:bg-gray-800 text-xs">{f}</span>
                      ))}
                    </div>
                  </td>
                ))}
                {cars.length < 3 && <td />}
              </tr>
            </tbody>
          </table>
        </motion.div>
      )}
    </div>
  );
}
