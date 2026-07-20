import { motion } from 'framer-motion';
import { Car as CarIcon, Sparkles, GitCompare, Wrench, ShieldCheck, Zap, Users, TrendingUp } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="container-app py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-3xl mx-auto mb-12">
        <span className="badge bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 mb-3">About VCS</span>
        <h1 className="font-display font-bold text-4xl mb-4">Virtual Car Showroom</h1>
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          An AI-powered automotive platform that helps buyers discover, compare and purchase cars while connecting them with verified mechanics — all in one place.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {[
          { icon: Sparkles, title: 'AI-First', desc: 'Smart recommendations and an intelligent chatbot guide every buyer to their ideal car.' },
          { icon: ShieldCheck, title: 'Verified', desc: 'Every listing and mechanic is verified, so buyers can shop with confidence.' },
          { icon: TrendingUp, title: 'Comprehensive', desc: 'From finance calculators to comparison tools, VCS covers the full car-buying journey.' },
        ].map((f, i) => (
          <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="card p-6">
            <div className="bg-brand-50 dark:bg-brand-900/30 text-brand-600 p-3 rounded-xl w-fit mb-4"><f.icon size={24} /></div>
            <h3 className="font-display font-semibold text-lg mb-2">{f.title}</h3>
            <p className="text-sm text-gray-500">{f.desc}</p>
          </motion.div>
        ))}
      </div>

      <div className="card p-8">
        <h2 className="font-display font-bold text-2xl mb-6">Our Modules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: CarIcon, label: 'Car Catalogue', desc: '100+ listings across 13 brands with full specs.' },
            { icon: GitCompare, label: 'Compare', desc: 'Side-by-side comparison of up to 3 cars.' },
            { icon: Sparkles, label: 'AI Recommend', desc: 'Personalized matches scored by compatibility.' },
            { icon: Wrench, label: 'Mechanic Locator', desc: 'Find verified mechanics with maps.' },
            { icon: Zap, label: 'EMI Calculator', desc: 'Plan your purchase with finance tools.' },
            { icon: Users, label: 'Dashboards', desc: 'Buyer, seller and admin panels.' },
            { icon: ShieldCheck, label: 'Auth & Roles', desc: 'JWT-based secure access.' },
            { icon: TrendingUp, label: 'Analytics', desc: 'Admin insights and statistics.' },
          ].map((m) => (
            <div key={m.label} className="p-4 rounded-xl border border-gray-100 dark:border-gray-800">
              <m.icon size={20} className="text-brand-600 mb-2" />
              <h4 className="font-semibold text-sm">{m.label}</h4>
              <p className="text-xs text-gray-500 mt-1">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 rounded-3xl bg-gradient-to-r from-gray-900 to-gray-800 p-10 text-center text-white">
        <h2 className="font-display font-bold text-2xl mb-3">Built as a Final Year Project</h2>
        <p className="text-gray-300 max-w-2xl mx-auto">VCS demonstrates full-stack development with React, Supabase, AI integration, responsive design and clean architecture — ready for real-world deployment.</p>
      </div>
    </div>
  );
}
