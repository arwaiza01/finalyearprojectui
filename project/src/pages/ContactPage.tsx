import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, Loader2 } from 'lucide-react';
import { useToast } from '../lib/toast';

export function ContactPage() {
  const { push } = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setForm({ name: '', email: '', message: '' });
      push('Message sent! We will get back to you soon.', 'success');
    }, 800);
  };

  return (
    <div className="container-app py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="font-display font-bold text-3xl">Get in Touch</h1>
        <p className="text-gray-500 mt-2">Have a question? We'd love to hear from you.</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          {[
            { icon: MapPin, title: 'Visit Us', value: 'Lahore, Pakistan' },
            { icon: Phone, title: 'Call Us', value: '+92 300 1234567' },
            { icon: Mail, title: 'Email Us', value: 'info@vcs.pk' },
          ].map((c) => (
            <div key={c.title} className="card p-5 flex items-center gap-3">
              <div className="bg-brand-50 dark:bg-brand-900/30 text-brand-600 p-3 rounded-xl"><c.icon size={20} /></div>
              <div>
                <p className="text-xs text-gray-500">{c.title}</p>
                <p className="font-semibold">{c.value}</p>
              </div>
            </div>
          ))}
        </div>

        <motion.form onSubmit={submit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6 lg:col-span-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Email</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" />
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Message</label>
            <textarea required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input min-h-[140px]" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary mt-4">
            {loading ? <><Loader2 size={16} className="animate-spin" /> Sending...</> : <><Send size={16} /> Send Message</>}
          </button>
        </motion.form>
      </div>
    </div>
  );
}
