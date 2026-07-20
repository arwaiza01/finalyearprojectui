import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Loader2, ArrowRight } from 'lucide-react';
import { recommendCars, RecommendInput, Recommendation } from '../lib/recommend';
import { CarCard } from '../components/CarCard';

const initial: RecommendInput = {
  budget: 5000000,
  fuel: 'Petrol',
  transmission: 'Automatic',
  familySize: 4,
  purpose: 'daily',
  city: 'Lahore',
  bodyType: '',
};

export function RecommendPage() {
  const [input, setInput] = useState<RecommendInput>(initial);
  const [results, setResults] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const recommend = async () => {
    setLoading(true);
    setSearched(true);
    const res = await recommendCars(input);
    setResults(res);
    setLoading(false);
  };

  return (
    <div className="container-app py-8">
      <div className="text-center mb-8">
        <span className="badge bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 mb-3">
          <Sparkles size={14} className="mr-1" /> AI Powered
        </span>
        <h1 className="font-display font-bold text-3xl">AI Car Recommendation</h1>
        <p className="text-gray-500 mt-2 max-w-xl mx-auto">
          Tell us your preferences and our AI engine will match you with the best cars, scored by compatibility.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-8">
        {/* Form */}
        <div className="card p-6 h-fit">
          <h3 className="font-display font-semibold mb-4">Your Preferences</h3>
          <div className="space-y-4">
            <Field label="Budget (PKR)">
              <input type="range" min={1000000} max={50000000} step={500000} value={input.budget} onChange={(e) => setInput({ ...input, budget: Number(e.target.value) })} className="w-full accent-brand-600" />
              <p className="text-sm font-semibold mt-1 text-brand-600">Rs {(input.budget / 100000).toFixed(0)} Lakh</p>
            </Field>

            <Field label="Fuel Type">
              <select value={input.fuel} onChange={(e) => setInput({ ...input, fuel: e.target.value })} className="input">
                <option>Petrol</option>
                <option>Diesel</option>
                <option>Electric</option>
                <option>Hybrid</option>
              </select>
            </Field>

            <Field label="Transmission">
              <select value={input.transmission} onChange={(e) => setInput({ ...input, transmission: e.target.value })} className="input">
                <option>Automatic</option>
                <option>Manual</option>
                <option>CVT</option>
              </select>
            </Field>

            <Field label="Family Size">
              <input type="number" min={1} max={9} value={input.familySize} onChange={(e) => setInput({ ...input, familySize: Number(e.target.value) })} className="input" />
            </Field>

            <Field label="Purpose">
              <select value={input.purpose} onChange={(e) => setInput({ ...input, purpose: e.target.value as any })} className="input">
                <option value="daily">Daily Use</option>
                <option value="family">Family</option>
                <option value="luxury">Luxury</option>
                <option value="sports">Sports</option>
                <option value="business">Business</option>
              </select>
            </Field>

            <Field label="City">
              <select value={input.city} onChange={(e) => setInput({ ...input, city: e.target.value })} className="input">
                {['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>

            <Field label="Body Type (optional)">
              <select value={input.bodyType} onChange={(e) => setInput({ ...input, bodyType: e.target.value })} className="input">
                <option value="">Any</option>
                <option>Sedan</option>
                <option>SUV</option>
                <option>Hatchback</option>
                <option>Coupe</option>
                <option>Pickup</option>
              </select>
            </Field>

            <button onClick={recommend} disabled={loading} className="btn-primary w-full">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Analyzing...</> : <><Sparkles size={16} /> Get Recommendations</>}
            </button>
          </div>
        </div>

        {/* Results */}
        <div>
          {!searched ? (
            <div className="card p-12 text-center h-full flex flex-col items-center justify-center">
              <Sparkles size={48} className="text-gray-300 mb-4" />
              <p className="text-gray-500">Set your preferences and click "Get Recommendations" to see your best matches.</p>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[...Array(4)].map((_, i) => <div key={i} className="card h-80 animate-pulse bg-gray-100 dark:bg-gray-800" />)}
            </div>
          ) : results.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-gray-500 mb-4">No strong matches found. Try adjusting your preferences.</p>
              <Link to="/cars" className="btn-outline">Browse all cars <ArrowRight size={14} /></Link>
            </div>
          ) : (
            <div>
              <p className="text-sm text-gray-500 mb-4">{results.length} matches found, ranked by AI compatibility</p>
              <div className="space-y-6">
                {results.map((r, i) => (
                  <motion.div
                    key={r.car.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="relative"
                  >
                    <div className="absolute -top-2 left-4 z-10 bg-brand-600 text-white text-xs font-bold px-2 py-1 rounded-md">{r.score}% match</div>
                    <CarCard car={r.car} index={i} />
                    <div className="card p-3 mt-1 text-xs text-gray-500">
                      <span className="font-semibold">Why: </span>{r.reasons.join(' · ')}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1.5">{label}</label>
      {children}
    </div>
  );
}
