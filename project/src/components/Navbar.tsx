import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Moon, Sun, Bell, User, Heart, LogOut, Car as CarIcon, ChevronDown } from 'lucide-react';
import { useTheme } from '../lib/theme';
import { useAuth } from '../lib/auth';
import { useWishlist } from '../lib/wishlist';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/cars', label: 'Cars' },
  { to: '/compare', label: 'Compare' },
  { to: '/recommend', label: 'AI Recommend' },
  { to: '/mechanics', label: 'Mechanics' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { theme, toggle } = useTheme();
  const { user, profile, signOut } = useAuth();
  const { ids } = useWishlist();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 glass border-b border-white/20 dark:border-white/10">
      <nav className="container-app flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2 font-display font-bold text-xl">
          <span className="bg-brand-600 text-white p-1.5 rounded-lg"><CarIcon size={20} /></span>
          <span>VCS</span>
        </Link>

        <div className="hidden lg:flex items-center gap-1">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-medium transition ${isActive ? 'text-brand-600 bg-brand-50 dark:bg-brand-900/30' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
          {profile?.role === 'seller' && <NavLink to="/seller" className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800">Seller</NavLink>}
          {profile?.role === 'admin' && <NavLink to="/admin" className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800">Admin</NavLink>}
        </div>

        <div className="flex items-center gap-2">
          <button onClick={toggle} className="btn-ghost p-2" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {user && (
            <Link to="/buyer" className="btn-ghost p-2 relative" aria-label="Wishlist">
              <Heart size={18} />
              {ids.length > 0 && <span className="absolute -top-0.5 -right-0.5 bg-brand-600 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">{ids.length}</span>}
            </Link>
          )}
          <button className="btn-ghost p-2 relative" aria-label="Notifications">
            <Bell size={18} />
          </button>

          {user ? (
            <div className="relative hidden sm:block">
              <button onClick={() => setMenuOpen((o) => !o)} className="btn-ghost py-1.5 px-2 flex items-center gap-1">
                <span className="bg-accent-600 text-white rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold">
                  {profile?.full_name?.charAt(0).toUpperCase() ?? user.email?.charAt(0).toUpperCase()}
                </span>
                <ChevronDown size={14} />
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="absolute right-0 mt-2 w-48 card p-1 shadow-xl">
                    <div className="px-3 py-2 text-xs text-gray-500 truncate">{user.email}</div>
                    <Link to="/buyer" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-sm"><User size={14} /> My Dashboard</Link>
                    <Link to="/buyer" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-sm"><Heart size={14} /> Wishlist</Link>
                    <button onClick={handleSignOut} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-sm text-brand-600"><LogOut size={14} /> Sign out</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link to="/login" className="btn-outline text-sm">Login</Link>
              <Link to="/signup" className="btn-primary text-sm">Sign up</Link>
            </div>
          )}

          <button onClick={() => setOpen((o) => !o)} className="lg:hidden btn-ghost p-2" aria-label="Menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="lg:hidden overflow-hidden glass border-t border-white/10">
            <div className="container-app py-3 flex flex-col gap-1">
              {navLinks.map((l) => (
                <NavLink key={l.to} to={l.to} end={l.to === '/'} onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-sm">
                  {l.label}
                </NavLink>
              ))}
              {profile?.role === 'seller' && <Link to="/seller" onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-sm">Seller Dashboard</Link>}
              {profile?.role === 'admin' && <Link to="/admin" onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-sm">Admin Panel</Link>}
              {user && <Link to="/buyer" onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-sm">My Dashboard</Link>}
              {!user && (
                <div className="flex gap-2 pt-2">
                  <Link to="/login" onClick={() => setOpen(false)} className="btn-outline flex-1 text-sm">Login</Link>
                  <Link to="/signup" onClick={() => setOpen(false)} className="btn-primary flex-1 text-sm">Sign up</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
