import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Play, Sparkles, Car as CarIcon, Wrench, GitCompare, ShieldCheck, TrendingUp, Star } from 'lucide-react';
import { supabase, Car, formatPKRShort } from '../lib/supabase';
import { CarCard } from '../components/CarCard';

const brands = ['Toyota', 'Honda', 'Suzuki', 'Hyundai', 'KIA', 'MG', 'BMW', 'Audi', 'Mercedes', 'Tesla', 'Nissan', 'Lexus', 'Ford'];

export function HomePage() {
  const [featured, setFeatured] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('cars')
      .select('*')
      .eq('status', 'approved')
      .order('rating', { ascending: false })
      .limit(8)
      .then(({ data }) => {
        setFeatured((data ?? []) as Car[]);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[88vh] min-h-[600px] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=1920"
            alt="Luxury sports car"
            className="h-full w-full object-cover animate-zoom-slow"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/30" />
        </div>

        <div className="relative container-app h-full flex flex-col justify-center text-white">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-2xl">
            <span className="badge bg-brand-600/90 text-white mb-4 px-3 py-1.5">
              <Sparkles size={14} className="mr-1" /> AI-Powered Car Platform
            </span>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-tight">
              Find Your Dream Car <span className="text-brand-400">With AI</span>
            </h1>
            <p className="mt-4 text-lg text-gray-200 max-w-xl">
              Compare, Explore and Buy Cars Smarter. Browse 100+ verified listings, get AI recommendations, locate trusted mechanics, and more.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/cars" className="btn-primary">
                Browse Cars <ArrowRight size={16} />
              </Link>
              <Link to="/recommend" className="btn-secondary">
                <Sparkles size={16} /> AI Recommendation
              </Link>
              <a href="#features" className="btn-outline text-white border-white/40 hover:bg-white/10">
                <Play size={16} /> Watch Demo
              </a>
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-gray-50 dark:from-gray-950 to-transparent h-16" />
      </section>

      {/* Stats */}
      <section className="container-app -mt-8 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: CarIcon, label: 'Cars Listed', value: '100+' },
            { icon: ShieldCheck, label: 'Verified Dealers', value: '40+' },
            { icon: Wrench, label: 'Mechanics', value: '20+' },
            { icon: Star, label: 'Happy Buyers', value: '5K+' },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="card p-5 flex items-center gap-3"
            >
              <div className="bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 p-3 rounded-xl">
                <s.icon size={22} />
              </div>
              <div>
                <p className="font-display font-bold text-2xl">{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Brands */}
      <section className="container-app py-16">
        <div className="text-center mb-10">
          <h2 className="font-display font-bold text-3xl">Browse by Brand</h2>
          <p className="text-gray-500 mt-2">Explore cars from leading manufacturers</p>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-3">
          {brands.map((b, i) => (
            <motion.div
              key={b}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
            >
              <Link
                to={`/cars?brand=${b}`}
                className="card p-4 flex flex-col items-center justify-center hover:border-brand-500 hover:shadow-lg transition group h-full"
              >
                <CarIcon size={26} className="text-gray-400 group-hover:text-brand-600 transition mb-2" />
                <span className="font-display font-semibold text-sm">{b}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="container-app pb-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display font-bold text-3xl">Featured Cars</h2>
            <p className="text-gray-500 mt-2">Top-rated picks just for you</p>
          </div>
          <Link to="/cars" className="btn-ghost text-brand-600 text-sm">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card h-80 animate-pulse bg-gray-100 dark:bg-gray-800" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((c, i) => (
              <CarCard key={c.id} car={c} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* Features */}
      <section id="features" className="bg-gray-100 dark:bg-gray-900 py-20">
        <div className="container-app">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl">Why Choose VCS?</h2>
            <p className="text-gray-500 mt-2">Everything you need to buy a car, in one place</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Sparkles, title: 'AI Recommendations', desc: 'Get personalized car suggestions based on your budget, family size and purpose.' },
              { icon: GitCompare, title: 'Compare Cars', desc: 'Compare up to 3 cars side-by-side on price, specs, features and more.' },
              { icon: Wrench, title: 'Mechanic Locator', desc: 'Find verified mechanics near you with ratings, hours and map locations.' },
              { icon: TrendingUp, title: 'Finance Calculator', desc: 'Estimate EMI and plan your purchase with our built-in finance tools.' },
            ].map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card p-6 hover:shadow-xl transition"
              >
                <div className="bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 p-3 rounded-xl w-fit mb-4">
                  <f.icon size={24} />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-app py-20">
        <div className="rounded-3xl bg-gradient-to-r from-brand-600 to-brand-700 p-10 sm:p-14 text-center text-white">
          <h2 className="font-display font-bold text-3xl sm:text-4xl">Ready to find your dream car?</h2>
          <p className="mt-3 text-white/90 max-w-xl mx-auto">Join thousands of buyers who found their perfect car with VCS AI assistance.</p>
          <div className="mt-6 flex justify-center gap-3 flex-wrap">
            <Link to="/signup" className="btn bg-white text-brand-700 hover:bg-gray-100">Get Started</Link>
            <Link to="/recommend" className="btn border border-white/40 text-white hover:bg-white/10">Try AI Recommend</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
