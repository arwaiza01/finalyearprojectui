import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Eye, GitCompare, Clock, Settings, User as UserIcon } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { supabase, Car } from '../lib/supabase';
import { CarCard } from '../components/CarCard';

export function BuyerDashboard() {
  const { user, profile, loading } = useAuth();
  const [wishlist, setWishlist] = useState<Car[]>([]);
  const [viewed, setViewed] = useState<Car[]>([]);
  const [tab, setTab] = useState<'wishlist' | 'viewed' | 'profile'>('wishlist');

  useEffect(() => {
    if (!user) return;
    supabase.from('wishlist').select('car_id').eq('user_id', user.id).then(({ data }) => {
      const ids = (data ?? []).map((r) => r.car_id);
      if (ids.length) supabase.from('cars').select('*').in('id', ids).then(({ data }) => setWishlist((data ?? []) as Car[]));
    });
    // Recently viewed: just show some popular cars as placeholder
    supabase.from('cars').select('*').eq('status', 'approved').order('rating', { ascending: false }).limit(4).then(({ data }) => setViewed((data ?? []) as Car[]));
  }, [user]);

  if (loading) return <div className="container-app py-20">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="container-app py-8">
      <h1 className="font-display font-bold text-3xl mb-2">My Dashboard</h1>
      <p className="text-gray-500 mb-6">Welcome back, {profile?.full_name ?? user.email}</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { icon: Heart, label: 'Wishlist', value: wishlist.length },
          { icon: Eye, label: 'Viewed', value: viewed.length },
          { icon: GitCompare, label: 'Comparisons', value: 0 },
          { icon: Clock, label: 'Pending Requests', value: 0 },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card p-4 flex items-center gap-3">
            <div className="bg-brand-50 dark:bg-brand-900/30 text-brand-600 p-2.5 rounded-xl"><s.icon size={20} /></div>
            <div><p className="font-display font-bold text-xl">{s.value}</p><p className="text-xs text-gray-500">{s.label}</p></div>
          </motion.div>
        ))}
      </div>

      <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-800">
        {([['wishlist', 'Wishlist'], ['viewed', 'Recently Viewed'], ['profile', 'Profile']] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition ${tab === key ? 'border-brand-600 text-brand-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'profile' ? (
        <div className="card p-6 max-w-lg">
          <h3 className="font-display font-semibold mb-4 flex items-center gap-2"><UserIcon size={18} /> Profile</h3>
          <div className="space-y-3 text-sm">
            <Row label="Name" value={profile?.full_name ?? '-'} />
            <Row label="Email" value={user.email ?? '-'} />
            <Row label="Role" value={profile?.role ?? '-'} />
            <Row label="Phone" value={profile?.phone ?? 'Not set'} />
            <Row label="City" value={profile?.city ?? 'Not set'} />
          </div>
          <Link to="/cars" className="btn-primary mt-5">Browse more cars</Link>
        </div>
      ) : (
        <div>
          {tab === 'wishlist' && (wishlist.length === 0 ? (
            <div className="card p-12 text-center">
              <Heart size={40} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500 mb-4">Your wishlist is empty.</p>
              <Link to="/cars" className="btn-primary">Browse cars</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlist.map((c, i) => <CarCard key={c.id} car={c} index={i} />)}
            </div>
          ))}
          {tab === 'viewed' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {viewed.map((c, i) => <CarCard key={c.id} car={c} index={i} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-800">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
