import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Star, Clock, Search, BadgeCheck } from 'lucide-react';
import { supabase, Mechanic } from '../lib/supabase';
import { Rating } from '../components/Rating';

const cities = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar'];

export function MechanicsPage() {
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    let q = supabase.from('mechanics').select('*').order('rating', { ascending: false });
    if (city) q = q.eq('city', city);
    if (search) q = q.or(`name.ilike.%${search}%,specialization.ilike.%${search}%`);
    q.then(({ data }) => {
      setMechanics((data ?? []) as Mechanic[]);
      setLoading(false);
    });
  }, [city, search]);

  return (
    <div className="container-app py-8">
      <div className="mb-6">
        <h1 className="font-display font-bold text-3xl">Mechanic Locator</h1>
        <p className="text-gray-500 mt-1">Find verified mechanics near you</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or specialization..." className="input pl-10" />
        </div>
        <select value={city} onChange={(e) => setCity(e.target.value)} className="input sm:w-48">
          <option value="">All cities</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <div key={i} className="card h-64 animate-pulse bg-gray-100 dark:bg-gray-800" />)}
        </div>
      ) : mechanics.length === 0 ? (
        <div className="card p-12 text-center text-gray-500">No mechanics found matching your filters.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mechanics.map((m, i) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="card overflow-hidden hover:shadow-xl transition"
            >
              <div className="h-40 bg-gray-100 dark:bg-gray-800 overflow-hidden">
                <img src={m.image_url ?? ''} alt={m.name} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display font-semibold flex items-center gap-1.5">
                      {m.name}
                      {m.verified && <BadgeCheck size={16} className="text-accent-600" />}
                    </h3>
                    <p className="text-sm text-gray-500">{m.specialization}</p>
                  </div>
                  <Rating value={m.rating} />
                </div>

                <div className="mt-3 space-y-1.5 text-sm text-gray-600 dark:text-gray-400">
                  <p className="flex items-center gap-2"><Star size={14} className="text-gray-400" /> {m.experience} years experience</p>
                  <p className="flex items-center gap-2"><MapPin size={14} className="text-gray-400" /> {m.workshop_address}, {m.city}</p>
                  <p className="flex items-center gap-2"><Clock size={14} className="text-gray-400" /> {m.availability}</p>
                  <p className="flex items-center gap-2"><Phone size={14} className="text-gray-400" /> {m.phone}</p>
                  <p className="flex items-center gap-2"><Mail size={14} className="text-gray-400" /> {m.email}</p>
                </div>

                {m.lat && m.lng && (
                  <a
                    href={`https://www.google.com/maps?q=${m.lat},${m.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-outline w-full mt-4 text-sm"
                  >
                    <MapPin size={14} /> View on Google Maps
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
