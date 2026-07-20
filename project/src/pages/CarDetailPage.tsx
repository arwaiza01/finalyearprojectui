import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, GitCompare, Phone, Calendar, ArrowLeft, Check, X, Gauge, Fuel, Settings, Zap, Cog, Users, Palette, Car as CarIcon, MapPin } from 'lucide-react';
import { supabase, Car, Review, formatPKR, formatPKRShort } from '../lib/supabase';
import { useWishlist } from '../lib/wishlist';
import { useCompare } from '../lib/compare';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { Rating } from '../components/Rating';
import { CarCard } from '../components/CarCard';

export function CarDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { has, toggle } = useWishlist();
  const { add, has: inCompare } = useCompare();
  const { user } = useAuth();
  const { push } = useToast();

  const [car, setCar] = useState<Car | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [emi, setEmi] = useState({ down: 0, rate: 12, years: 5 });
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      supabase.from('cars').select('*').eq('id', id).maybeSingle(),
      supabase.from('reviews').select('*').eq('car_id', id).order('created_at', { ascending: false }),
    ]).then(([c, r]) => {
      setCar(c.data as Car | null);
      setReviews((r.data ?? []) as Review[]);
      setLoading(false);
      if (c.data) {
        supabase
          .from('cars')
          .select('*')
          .eq('status', 'approved')
          .eq('brand', (c.data as Car).brand)
          .neq('id', id)
          .limit(4)
          .then(({ data }) => setRelated((data ?? []) as Car[]));
      }
    });
  }, [id]);

  if (loading) return <div className="container-app py-20"><div className="card h-96 animate-pulse bg-gray-100 dark:bg-gray-800" /></div>;
  if (!car) return (
    <div className="container-app py-20 text-center">
      <p className="text-gray-500 mb-4">Car not found.</p>
      <Link to="/cars" className="btn-primary">Browse all cars</Link>
    </div>
  );

  const images = car.images?.length ? car.images : [car.image_url ?? ''];
  const wished = has(car.id);
  const comparing = inCompare(car.id);

  // EMI calculation
  const principal = car.price - (emi.down || 0);
  const monthlyRate = emi.rate / 100 / 12;
  const months = emi.years * 12;
  const emiAmount = principal > 0 && monthlyRate > 0
    ? Math.round((principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1))
    : Math.round(principal / months);

  const specs = [
    { icon: Gauge, label: 'Mileage', value: car.mileage },
    { icon: Fuel, label: 'Fuel', value: car.fuel },
    { icon: Settings, label: 'Transmission', value: car.transmission },
    { icon: Zap, label: 'Horsepower', value: car.horsepower },
    { icon: Cog, label: 'Engine', value: car.engine },
    { icon: Users, label: 'Seats', value: car.seats },
    { icon: Palette, label: 'Color', value: car.color },
    { icon: CarIcon, label: 'Body Type', value: car.body_type },
  ].filter((s) => s.value);

  const submitReview = async () => {
    if (!user) {
      push('Please login to leave a review', 'error');
      navigate('/login');
      return;
    }
    if (!newReview.comment.trim()) {
      push('Please write a comment', 'error');
      return;
    }
    const { data } = await supabase
      .from('reviews')
      .insert({ car_id: car.id, user_id: user.id, user_name: (user.email ?? '').split('@')[0], rating: newReview.rating, comment: newReview.comment })
      .select('*')
      .single();
    if (data) {
      setReviews((r) => [data as Review, ...r]);
      setNewReview({ rating: 5, comment: '' });
      push('Review added', 'success');
    }
  };

  return (
    <div className="container-app py-8">
      <Link to="/cars" className="inline-flex items-center text-sm text-gray-500 hover:text-brand-600 mb-4">
        <ArrowLeft size={16} className="mr-1" /> Back to cars
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Images */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="card overflow-hidden h-80 sm:h-96 bg-gray-100 dark:bg-gray-800">
            <img src={images[activeImg]} alt={`${car.brand} ${car.model}`} className="h-full w-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 mt-3 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`h-16 w-24 rounded-lg overflow-hidden border-2 shrink-0 ${activeImg === i ? 'border-brand-600' : 'border-transparent'}`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          <div className="mt-4 card p-4 text-center">
            <p className="text-sm text-gray-500 mb-2">360° View (placeholder)</p>
            <div className="h-32 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 flex items-center justify-center">
              <CarIcon size={40} className="text-gray-400" />
            </div>
          </div>
        </motion.div>

        {/* Details */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="flex items-start justify-between">
            <div>
              <span className="badge bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300">{car.brand}</span>
              <h1 className="font-display font-bold text-3xl mt-2">{car.model} {car.variant}</h1>
              <div className="flex items-center gap-3 mt-2">
                <Rating value={car.rating} />
                <span className="text-sm text-gray-500">{reviews.length} reviews</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Price</p>
              <p className="font-display font-bold text-2xl text-brand-600 dark:text-brand-400">{formatPKRShort(car.price)}</p>
              <p className="text-xs text-gray-400">{formatPKR(car.price)}</p>
            </div>
          </div>

          <div className="flex gap-2 mt-5 flex-wrap">
            <button
              onClick={() => { if (!user) { push('Login to use wishlist', 'error'); navigate('/login'); return; } toggle(car.id); }}
              className={wished ? 'btn-primary' : 'btn-outline'}
            >
              <Heart size={16} className={wished ? 'fill-current' : ''} /> {wished ? 'Saved' : 'Wishlist'}
            </button>
            <button
              onClick={() => { if (comparing) return; add({ id: car.id, brand: car.brand, model: car.model, image_url: car.image_url, price: car.price }); push('Added to compare', 'success'); }}
              className="btn-outline"
            >
              <GitCompare size={16} /> Compare
            </button>
            <button onClick={() => push('Test drive request sent to dealer', 'success')} className="btn-secondary">
              <Calendar size={16} /> Book Test Drive
            </button>
            <button onClick={() => push('Seller will contact you shortly', 'success')} className="btn-outline">
              <Phone size={16} /> Contact Seller
            </button>
          </div>

          {/* Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            {specs.map((s) => (
              <div key={s.label} className="card p-3 text-center">
                <s.icon size={18} className="mx-auto text-brand-600 mb-1" />
                <p className="text-xs text-gray-500">{s.label}</p>
                <p className="text-sm font-semibold">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="card p-5 mt-6">
            <h3 className="font-display font-semibold mb-2">Description</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{car.description}</p>
            {car.features && car.features.length > 0 && (
              <>
                <h4 className="font-display font-semibold mt-4 mb-2 text-sm">Features</h4>
                <div className="flex flex-wrap gap-2">
                  {car.features.map((f) => (
                    <span key={f} className="badge bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">{f}</span>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Dealer */}
          <div className="card p-5 mt-4 flex items-center gap-4">
            <div className="bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-300 p-3 rounded-xl">
              <MapPin size={22} />
            </div>
            <div>
              <p className="font-semibold">{car.dealer}</p>
              <p className="text-sm text-gray-500">Verified dealer · {car.brand} authorized</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Pros / Cons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="card p-5">
          <h3 className="font-display font-semibold mb-3 text-emerald-600">Pros</h3>
          <ul className="space-y-2 text-sm">
            {['Reliable performance', 'Good fuel economy', 'Comfortable interior', 'Strong resale value'].map((p) => (
              <li key={p} className="flex items-center gap-2"><Check size={16} className="text-emerald-600" /> {p}</li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h3 className="font-display font-semibold mb-3 text-brand-600">Cons</h3>
          <ul className="space-y-2 text-sm">
            {['Premium maintenance cost', 'Limited cargo space', 'Higher insurance', 'Wait period for delivery'].map((c) => (
              <li key={c} className="flex items-center gap-2"><X size={16} className="text-brand-600" /> {c}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* EMI Calculator */}
      <div className="card p-6 mt-8">
        <h3 className="font-display font-semibold text-lg mb-4">EMI / Finance Calculator</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Down Payment (PKR)</label>
            <input type="number" value={emi.down} onChange={(e) => setEmi({ ...emi, down: Number(e.target.value) })} className="input" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Interest Rate (% per year)</label>
            <input type="number" value={emi.rate} onChange={(e) => setEmi({ ...emi, rate: Number(e.target.value) })} className="input" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Loan Tenure (years)</label>
            <input type="number" value={emi.years} onChange={(e) => setEmi({ ...emi, years: Number(e.target.value) })} className="input" />
          </div>
        </div>
        <div className="mt-5 bg-brand-50 dark:bg-brand-900/20 rounded-xl p-4 flex flex-wrap gap-6">
          <div><p className="text-xs text-gray-500">Monthly EMI</p><p className="font-display font-bold text-2xl text-brand-600">{formatPKR(emiAmount)}</p></div>
          <div><p className="text-xs text-gray-500">Total Interest</p><p className="font-display font-bold text-xl">{formatPKR(emiAmount * months - principal)}</p></div>
          <div><p className="text-xs text-gray-500">Total Payable</p><p className="font-display font-bold text-xl">{formatPKR(emiAmount * months)}</p></div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-8">
        <h3 className="font-display font-bold text-2xl mb-4">Reviews ({reviews.length})</h3>
        <div className="card p-5 mb-4">
          <h4 className="font-semibold mb-3">Write a Review</h4>
          <div className="flex gap-2 mb-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} onClick={() => setNewReview({ ...newReview, rating: n })}>
                <span className={n <= newReview.rating ? 'text-amber-400' : 'text-gray-300'}>★</span>
              </button>
            ))}
          </div>
          <textarea value={newReview.comment} onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })} placeholder="Share your experience..." className="input min-h-[80px]" />
          <button onClick={submitReview} className="btn-primary mt-3">Submit Review</button>
        </div>

        {reviews.length === 0 ? (
          <p className="text-gray-500 text-sm">No reviews yet. Be the first to review!</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="card p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm">{r.user_name ?? 'Anonymous'}</p>
                  <Rating value={r.rating} size={14} />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className="mt-12">
          <h3 className="font-display font-bold text-2xl mb-4">Related Cars</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((c, i) => <CarCard key={c.id} car={c} index={i} />)}
          </div>
        </div>
      )}
    </div>
  );
}
