import { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Car as CarIcon, Wrench, CheckCircle, Clock, DollarSign, TrendingUp, Trash2, Check } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { supabase, Car, Profile, Mechanic, formatPKRShort } from '../lib/supabase';
import { useToast } from '../lib/toast';

export function AdminDashboard() {
  const { user, profile, loading } = useAuth();
  const { push } = useToast();
  const [tab, setTab] = useState<'overview' | 'cars' | 'users' | 'mechanics'>('overview');
  const [cars, setCars] = useState<Car[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);

  useEffect(() => {
    supabase.from('cars').select('*').order('created_at', { ascending: false }).then(({ data }) => setCars((data ?? []) as Car[]));
    supabase.from('profiles').select('*').order('created_at', { ascending: false }).then(({ data }) => setUsers((data ?? []) as Profile[]));
    supabase.from('mechanics').select('*').order('rating', { ascending: false }).then(({ data }) => setMechanics((data ?? []) as Mechanic[]));
  }, []);

  if (loading) return <div className="container-app py-20">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (profile?.role !== 'admin') return <Navigate to="/" replace />;

  const approveCar = async (id: string) => {
    await supabase.from('cars').update({ status: 'approved' }).eq('id', id);
    setCars((c) => c.map((x) => (x.id === id ? { ...x, status: 'approved' } : x)));
    push('Car approved', 'success');
  };
  const deleteCar = async (id: string) => {
    await supabase.from('cars').delete().eq('id', id);
    setCars((c) => c.filter((x) => x.id !== id));
    push('Car removed', 'success');
  };

  const stats = {
    users: users.length,
    cars: cars.length,
    pending: cars.filter((c) => c.status === 'pending').length,
    mechanics: mechanics.length,
    revenue: cars.filter((c) => c.status === 'sold').reduce((s, c) => s + c.price, 0),
  };

  return (
    <div className="container-app py-8">
      <h1 className="font-display font-bold text-3xl mb-2">Admin Panel</h1>
      <p className="text-gray-500 mb-6">Manage users, cars, mechanics and approvals</p>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          { icon: Users, label: 'Users', value: stats.users },
          { icon: CarIcon, label: 'Cars', value: stats.cars },
          { icon: Clock, label: 'Pending', value: stats.pending },
          { icon: Wrench, label: 'Mechanics', value: stats.mechanics },
          { icon: DollarSign, label: 'Revenue', value: formatPKRShort(stats.revenue) },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card p-4 flex items-center gap-3">
            <div className="bg-brand-50 dark:bg-brand-900/30 text-brand-600 p-2.5 rounded-xl"><s.icon size={20} /></div>
            <div><p className="font-display font-bold text-lg">{s.value}</p><p className="text-xs text-gray-500">{s.label}</p></div>
          </motion.div>
        ))}
      </div>

      <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-800 overflow-x-auto">
        {([['overview', 'Overview'], ['cars', 'Cars'], ['users', 'Users'], ['mechanics', 'Mechanics']] as const).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} className={`px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition ${tab === key ? 'border-brand-600 text-brand-600' : 'border-transparent text-gray-500'}`}>{label}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="font-display font-semibold mb-4 flex items-center gap-2"><TrendingUp size={18} /> Recent Activity</h3>
            <div className="space-y-2">
              {cars.slice(0, 5).map((c) => (
                <div key={c.id} className="flex items-center justify-between text-sm py-2 border-b border-gray-100 dark:border-gray-800">
                  <span>{c.brand} {c.model}</span>
                  <span className="text-gray-500">{c.status}</span>
                </div>
              ))}
              {cars.length === 0 && <p className="text-gray-500 text-sm">No activity yet.</p>}
            </div>
          </div>
          <div className="card p-6">
            <h3 className="font-display font-semibold mb-4 flex items-center gap-2"><CheckCircle size={18} /> System Status</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Database</span><span className="text-emerald-600">Operational</span></div>
              <div className="flex justify-between"><span>Auth Service</span><span className="text-emerald-600">Operational</span></div>
              <div className="flex justify-between"><span>AI Chatbot</span><span className="text-emerald-600">Active</span></div>
              <div className="flex justify-between"><span>Maps API</span><span className="text-emerald-600">Connected</span></div>
            </div>
          </div>
        </div>
      )}

      {tab === 'cars' && (
        <div className="space-y-3">
          {cars.map((c) => (
            <div key={c.id} className="card p-4 flex items-center gap-4">
              <img src={c.image_url ?? ''} alt={c.model} className="h-14 w-20 rounded-lg object-cover bg-gray-100 dark:bg-gray-800" />
              <div className="flex-1">
                <Link to={`/cars/${c.id}`} className="font-display font-semibold hover:text-brand-600">{c.brand} {c.model}</Link>
                <p className="text-sm text-gray-500">{formatPKRShort(c.price)} · {c.dealer}</p>
              </div>
              <span className={`badge ${c.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : c.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100'}`}>{c.status}</span>
              {c.status === 'pending' && <button onClick={() => approveCar(c.id)} className="btn-outline text-sm py-1.5"><Check size={14} /> Approve</button>}
              <button onClick={() => deleteCar(c.id)} className="btn-ghost p-2 text-brand-600"><Trash2 size={16} /></button>
            </div>
          ))}
          {cars.length === 0 && <p className="text-gray-500">No cars.</p>}
        </div>
      )}

      {tab === 'users' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-900 text-left">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Role</th>
                <th className="p-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-gray-100 dark:border-gray-800">
                  <td className="p-3 font-medium">{u.full_name ?? '-'}</td>
                  <td className="p-3 text-gray-500">{u.email}</td>
                  <td className="p-3"><span className="badge bg-brand-50 dark:bg-brand-900/30 text-brand-700">{u.role}</span></td>
                  <td className="p-3 text-gray-500">{new Date(u.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {users.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-gray-500">No users yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'mechanics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mechanics.map((m) => (
            <div key={m.id} className="card p-4">
              <h4 className="font-display font-semibold">{m.name}</h4>
              <p className="text-sm text-gray-500">{m.specialization} · {m.city}</p>
              <p className="text-sm mt-1">⭐ {m.rating} · {m.experience} yrs</p>
            </div>
          ))}
          {mechanics.length === 0 && <p className="text-gray-500">No mechanics.</p>}
        </div>
      )}
    </div>
  );
}
