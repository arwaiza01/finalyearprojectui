import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Car as CarIcon, Plus, Edit2, Trash2, DollarSign, Package, CheckCircle, Clock } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { supabase, Car, formatPKRShort } from '../lib/supabase';
import { useToast } from '../lib/toast';

const emptyForm = {
  brand: '', model: '', variant: '', year: 2023, mileage: '', fuel: 'Petrol', transmission: 'Automatic',
  engine: '', horsepower: '', torque: '', color: '', body_type: 'Sedan', top_speed: '', seats: 5,
  price: 0, dealer: '', description: '', features: '', image_url: '',
};

export function SellerDashboard() {
  const { user, profile, loading } = useAuth();
  const { push } = useToast();
  const [cars, setCars] = useState<Car[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = () => {
    if (!user) return;
    supabase.from('cars').select('*').eq('seller_id', user.id).order('created_at', { ascending: false }).then(({ data }) => {
      setCars((data ?? []) as Car[]);
    });
  };

  useEffect(() => { load(); }, [user]);

  if (loading) return <div className="container-app py-20">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (profile?.role !== 'seller' && profile?.role !== 'admin') return <Navigate to="/" replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      year: Number(form.year),
      seats: Number(form.seats),
      price: Number(form.price),
      features: form.features.split(',').map((f) => f.trim()).filter(Boolean),
      images: form.image_url ? [form.image_url] : [],
      seller_id: user!.id,
      rating: 0,
      status: 'pending' as const,
    };
    const { error } = await supabase.from('cars').insert(payload);
    if (error) push(error.message, 'error');
    else { push('Car listing created (pending approval)', 'success'); setForm(emptyForm); setShowForm(false); load(); }
  };

  const remove = async (id: string) => {
    await supabase.from('cars').delete().eq('id', id);
    push('Listing deleted', 'success');
    load();
  };

  const stats = {
    total: cars.length,
    pending: cars.filter((c) => c.status === 'pending').length,
    approved: cars.filter((c) => c.status === 'approved').length,
    sold: cars.filter((c) => c.status === 'sold').length,
    revenue: cars.filter((c) => c.status === 'sold').reduce((s, c) => s + c.price, 0),
  };

  return (
    <div className="container-app py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-3xl">Seller Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage your car listings</p>
        </div>
        <button onClick={() => setShowForm((o) => !o)} className="btn-primary">
          <Plus size={16} /> {showForm ? 'Close' : 'Add Car'}
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { icon: Package, label: 'Total Listings', value: stats.total },
          { icon: Clock, label: 'Pending', value: stats.pending },
          { icon: CheckCircle, label: 'Approved', value: stats.approved },
          { icon: DollarSign, label: 'Sold Revenue', value: formatPKRShort(stats.revenue) },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card p-4 flex items-center gap-3">
            <div className="bg-brand-50 dark:bg-brand-900/30 text-brand-600 p-2.5 rounded-xl"><s.icon size={20} /></div>
            <div><p className="font-display font-bold text-lg">{s.value}</p><p className="text-xs text-gray-500">{s.label}</p></div>
          </motion.div>
        ))}
      </div>

      {showForm && (
        <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} onSubmit={submit} className="card p-6 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <h3 className="font-display font-semibold md:col-span-3">New Car Listing</h3>
          <Input label="Brand" value={form.brand} onChange={(v) => setForm({ ...form, brand: v })} required />
          <Input label="Model" value={form.model} onChange={(v) => setForm({ ...form, model: v })} required />
          <Input label="Variant" value={form.variant} onChange={(v) => setForm({ ...form, variant: v })} />
          <Input label="Year" type="number" value={String(form.year)} onChange={(v) => setForm({ ...form, year: Number(v) })} required />
          <Input label="Price (PKR)" type="number" value={String(form.price)} onChange={(v) => setForm({ ...form, price: Number(v) })} required />
          <Input label="Mileage" value={form.mileage} onChange={(v) => setForm({ ...form, mileage: v })} />
          <Select label="Fuel" value={form.fuel} onChange={(v) => setForm({ ...form, fuel: v })} options={['Petrol', 'Diesel', 'Electric', 'Hybrid']} />
          <Select label="Transmission" value={form.transmission} onChange={(v) => setForm({ ...form, transmission: v })} options={['Automatic', 'Manual', 'CVT']} />
          <Select label="Body Type" value={form.body_type} onChange={(v) => setForm({ ...form, body_type: v })} options={['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Pickup']} />
          <Input label="Engine" value={form.engine} onChange={(v) => setForm({ ...form, engine: v })} />
          <Input label="Horsepower" value={form.horsepower} onChange={(v) => setForm({ ...form, horsepower: v })} />
          <Input label="Color" value={form.color} onChange={(v) => setForm({ ...form, color: v })} />
          <Input label="Seats" type="number" value={String(form.seats)} onChange={(v) => setForm({ ...form, seats: Number(v) })} />
          <Input label="Dealer" value={form.dealer} onChange={(v) => setForm({ ...form, dealer: v })} />
          <Input label="Image URL" value={form.image_url} onChange={(v) => setForm({ ...form, image_url: v })} placeholder="https://..." />
          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input min-h-[80px]" />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Features (comma separated)</label>
            <input value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} className="input" placeholder="ABS, Airbags, Sunroof" />
          </div>
          <button type="submit" className="btn-primary md:col-span-3">Create Listing</button>
        </motion.form>
      )}

      {cars.length === 0 ? (
        <div className="card p-12 text-center">
          <CarIcon size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 mb-4">You haven't listed any cars yet.</p>
          <button onClick={() => setShowForm(true)} className="btn-primary">Add your first car</button>
        </div>
      ) : (
        <div className="space-y-3">
          {cars.map((c) => (
            <div key={c.id} className="card p-4 flex items-center gap-4">
              <img src={c.image_url ?? ''} alt={c.model} className="h-16 w-24 rounded-lg object-cover bg-gray-100 dark:bg-gray-800" />
              <div className="flex-1">
                <Link to={`/cars/${c.id}`} className="font-display font-semibold hover:text-brand-600">{c.brand} {c.model}</Link>
                <p className="text-sm text-gray-500">{c.variant} · {formatPKRShort(c.price)}</p>
              </div>
              <span className={`badge ${c.status === 'approved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : c.status === 'pending' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-gray-100 text-gray-700'}`}>{c.status}</span>
              <button onClick={() => remove(c.id)} className="btn-ghost p-2 text-brand-600"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Input({ label, value, onChange, type = 'text', required, placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean; placeholder?: string }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1.5">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} required={required} placeholder={placeholder} className="input" />
    </div>
  );
}
function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1.5">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="input">
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}
