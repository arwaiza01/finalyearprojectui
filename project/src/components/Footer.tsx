import { Link } from 'react-router-dom';
import { Car as CarIcon, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-20">
      <div className="container-app py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 font-display font-bold text-xl text-white mb-3">
            <span className="bg-brand-600 text-white p-1.5 rounded-lg"><CarIcon size={20} /></span>
            VCS
          </div>
          <p className="text-sm text-gray-400">Virtual Car Showroom — AI-powered platform to compare, explore and buy cars smarter across Pakistan.</p>
          <div className="flex gap-3 mt-4">
            <a href="#" className="hover:text-brand-400"><Facebook size={18} /></a>
            <a href="#" className="hover:text-brand-400"><Twitter size={18} /></a>
            <a href="#" className="hover:text-brand-400"><Instagram size={18} /></a>
            <a href="#" className="hover:text-brand-400"><Linkedin size={18} /></a>
          </div>
        </div>
        <div>
          <h4 className="font-display font-semibold text-white mb-3">Explore</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/cars" className="hover:text-brand-400">Browse Cars</Link></li>
            <li><Link to="/compare" className="hover:text-brand-400">Compare</Link></li>
            <li><Link to="/recommend" className="hover:text-brand-400">AI Recommendation</Link></li>
            <li><Link to="/mechanics" className="hover:text-brand-400">Find Mechanics</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-semibold text-white mb-3">Company</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-brand-400">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-brand-400">Contact</Link></li>
            <li><Link to="/login" className="hover:text-brand-400">Login</Link></li>
            <li><Link to="/signup" className="hover:text-brand-400">Become a Seller</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-semibold text-white mb-3">Contact</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li className="flex items-center gap-2"><MapPin size={14} /> Lahore, Pakistan</li>
            <li className="flex items-center gap-2"><Phone size={14} /> +92 300 1234567</li>
            <li className="flex items-center gap-2"><Mail size={14} /> info@vcs.pk</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-800 py-4 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} Virtual Car Showroom. Final Year Project. All rights reserved.
      </div>
    </footer>
  );
}
