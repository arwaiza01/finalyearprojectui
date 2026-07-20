import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { supabase, Car } from '../lib/supabase';
import { CarCard } from '../components/CarCard';

const brands = ['Toyota', 'Honda', 'Suzuki', 'Hyundai', 'KIA', 'MG', 'BMW', 'Audi', 'Mercedes', 'Tesla', 'Nissan', 'Lexus', 'Ford'];
const fuels = ['Petrol', 'Diesel', 'Electric', 'Hybrid'];
const transmissions = ['Automatic', 'Manual', 'CVT'];
const bodyTypes = ['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Pickup'];
const sorts = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Popularity' },
];

export function CarsPage() {
  const [params, setParams] = useSearchParams();
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    brand: params.get('brand') ?? '',
    fuel: params.get('fuel') ?? '',
    transmission: params.get('transmission') ?? '',
    bodyType: params.get('body') ?? '',
    minPrice: '',
    maxPrice: '',
    year: '',
    color: '',
    sort: 'newest',
    search: '',
  });

  useEffect(() => {
    const f = { ...filters };
    setLoading(true);
    let q = supabase.from('cars').select('*').eq('status', 'approved');
    if (f.brand) q = q.eq('brand', f.brand);
    if (f.fuel) q = q.ilike('fuel', `%${f.fuel}%`);
    if (f.transmission) q = q.ilike('transmission', `%${f.transmission}%`);
    if (f.bodyType) q = q.eq('body_type', f.bodyType);
    if (f.minPrice) q = q.gte('price', Number(f.minPrice));
    if (f.maxPrice) q = q.lte('price', Number(f.maxPrice));
    if (f.year) q = q.gte('year', Number(f.year));
    if (f.color) q = q.ilike('color', `%${f.color}%`);
    if (f.search) q = q.or(`brand.ilike.%${f.search}%,model.ilike.%${f.search}%,variant.ilike.%${f.search}%`);

    if (f.sort === 'price_asc') q = q.order('price', { ascending: true });
    else if (f.sort === 'price_desc') q = q.order('price', { ascending: false });
    else if (f.sort === 'rating') q = q.order('rating', { ascending: false });
    else q = q.order('created_at', { ascending: false });

    q.then(({ data }) => {
      setCars((data ?? []) as Car[]);
      setLoading(false);
    });
  }, [filters]);

  const update = (key: string, value: string) => {
    setFilters((f) => ({ ...f, [key]: value }));
    if (key === 'brand' || key === 'fuel' || key === 'transmission' || key === 'bodyType') {
      const map: Record<string, string> = { brand: 'brand', fuel: 'fuel', transmission: 'transmission', bodyType: 'body' };
      if (value) params.set(map[key], value);
      else params.delete(map[key]);
      setParams(params);
    }
  };

  const clearAll = () => {
    setFilters({ brand: '', fuel: '', transmission: '', bodyType: '', minPrice: '', maxPrice: '', year: '', color: '', sort: 'newest', search: '' });
    setParams({});
  };

  const activeCount = useMemo(
    () => Object.values(filters).filter((v) => v && v !== 'newest').length,
    [filters]
  );

  return (
    <div className="container-app py-8">
      <div className="mb-6">
        <h1 className="font-display font-bold text-3xl">Browse Cars</h1>
        <p className="text-gray-500 mt-1">Find the perfect car from our verified listings</p>
      </div>

      {/* Search bar */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={filters.search}
            onChange={(e) => update('search', e.target.value)}
            placeholder="Search by brand, model, variant..."
            className="input pl-10"
          />
        </div>
        <button onClick={() => setShowFilters((o) => !o)} className="btn-outline lg:hidden">
          <SlidersHorizontal size={16} /> Filters {activeCount > 0 && `(${activeCount})`}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">
        {/* Filters */}
        <aside className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
          <div className="card p-5 sticky top-20 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold">Filters</h3>
              {activeCount > 0 && (
                <button onClick={clearAll} className="text-xs text-brand-600 flex items-center gap-1">
                  <X size={12} /> Clear all
                </button>
              )}
            </div>

            <Filter label="Brand">
              <select value={filters.brand} onChange={(e) => update('brand', e.target.value)} className="input text-sm">
                <option value="">All brands</option>
                {brands.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </Filter>

            <Filter label="Body Type">
              <select value={filters.bodyType} onChange={(e) => update('bodyType', e.target.value)} className="input text-sm">
                <option value="">All types</option>
                {bodyTypes.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </Filter>

            <Filter label="Fuel">
              <select value={filters.fuel} onChange={(e) => update('fuel', e.target.value)} className="input text-sm">
                <option value="">All fuels</option>
                {fuels.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </Filter>

            <Filter label="Transmission">
              <select value={filters.transmission} onChange={(e) => update('transmission', e.target.value)} className="input text-sm">
                <option value="">All</option>
                {transmissions.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Filter>

            <Filter label="Price (PKR)">
              <div className="grid grid-cols-2 gap-2">
                <input type="number" value={filters.minPrice} onChange={(e) => update('minPrice', e.target.value)} placeholder="Min" className="input text-sm" />
                <input type="number" value={filters.maxPrice} onChange={(e) => update('maxPrice', e.target.value)} placeholder="Max" className="input text-sm" />
              </div>
            </Filter>

            <Filter label="Year (min)">
              <input type="number" value={filters.year} onChange={(e) => update('year', e.target.value)} placeholder="2020" className="input text-sm" />
            </Filter>

            <Filter label="Color">
              <input value={filters.color} onChange={(e) => update('color', e.target.value)} placeholder="e.g. White" className="input text-sm" />
            </Filter>
          </div>
        </aside>

        {/* Results */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              {loading ? 'Loading...' : `${cars.length} car${cars.length !== 1 ? 's' : ''} found`}
            </p>
            <select value={filters.sort} onChange={(e) => update('sort', e.target.value)} className="input text-sm w-auto">
              {sorts.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => <div key={i} className="card h-80 animate-pulse bg-gray-100 dark:bg-gray-800" />)}
            </div>
          ) : cars.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-gray-500 mb-4">No cars match your filters.</p>
              <button onClick={clearAll} className="btn-primary">Clear filters</button>
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {cars.map((c, i) => <CarCard key={c.id} car={c} index={i} />)}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

function Filter({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1.5">{label}</label>
      {children}
    </div>
  );
}
