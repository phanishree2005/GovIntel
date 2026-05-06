import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Menu, X, Shield, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuthStore } from '../store';
import { authAPI } from '../services/api';
import clsx from 'clsx';

const Logo = () => (
  <Link to="/" className="flex items-center gap-2.5 group">
    <div className="w-8 h-8 rounded-lg bg-indigo flex items-center justify-center shadow-sm group-hover:shadow-glow transition-shadow">
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white">
        <path d="M12 2L21 6V13C21 17.97 17 22 12 23C7 22 3 17.97 3 13V6L12 2Z"/>
        <text x="12" y="16" textAnchor="middle" fontFamily="Outfit" fontWeight="700" fontSize="9" fill="white">G</text>
      </svg>
    </div>
    <span className="font-display text-lg font-bold tracking-tight">
      <span className="text-charcoal">Gov</span>
      <span className="text-indigo">Intel</span>
    </span>
  </Link>
);

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { user, isAuthenticated, clearUser } = useAuthStore();
  const navigate = useNavigate();

  const logoutMutation = useMutation({
    mutationFn: authAPI.logout,
    onSuccess: () => {
      clearUser();
      toast.success('Logged out successfully.');
      navigate('/');
    },
    onError: () => { clearUser(); navigate('/'); },
  });

  const navLinks = [
    { to: '/', label: 'Discover' },
    { to: '/results', label: 'Browse Schemes' },
  ];

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <header className="bg-glass border-b border-gray-100 sticky top-0 z-50">
      <nav className="page-section py-3.5 flex items-center justify-between gap-4">
        <Logo />

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ to, label }) => (
            <NavLink key={to} to={to} end
              className={({ isActive }) => isActive ? 'nav-link-active' : 'nav-link'}>
              {label}
            </NavLink>
          ))}
        </div>

        {/* Right actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(o => !o)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-indigo-50 transition-all"
              >
                <div className="w-8 h-8 rounded-full bg-indigo flex items-center justify-center text-white text-xs font-bold">
                  {initials}
                </div>
                <span className="text-sm font-medium text-charcoal">{user?.name?.split(' ')[0]}</span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-1 w-52 card shadow-card-hover animate-slide-down z-50 p-1.5">
                  <Link to="/profile" onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-indigo-50 text-sm text-charcoal">
                    <User size={15} className="text-indigo" /> My Profile
                  </Link>
                  {user?.role === 'admin' && (
                    <Link to="/admin" onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-indigo-50 text-sm text-charcoal">
                      <LayoutDashboard size={15} className="text-indigo" /> Admin Panel
                    </Link>
                  )}
                  <hr className="my-1 border-gray-100" />
                  <button onClick={() => { setDropdownOpen(false); logoutMutation.mutate(); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-red-50 text-sm text-terracotta">
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-ghost text-sm">Log in</Link>
              <Link to="/register" className="btn-primary text-sm">Get Started</Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button className="md:hidden btn-ghost p-2" onClick={() => setMobileOpen(o => !o)}>
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 animate-slide-down space-y-2">
          {navLinks.map(({ to, label }) => (
            <NavLink key={to} to={to} end onClick={() => setMobileOpen(false)}
              className={({ isActive }) => clsx('block px-3 py-2.5 rounded-xl text-sm font-medium', isActive ? 'bg-indigo-50 text-indigo' : 'text-charcoal hover:bg-gray-50')}>
              {label}
            </NavLink>
          ))}
          <hr className="border-gray-100 my-2" />
          {isAuthenticated ? (
            <>
              <Link to="/profile" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm text-charcoal hover:bg-gray-50">My Profile</Link>
              {user?.role === 'admin' && <Link to="/admin" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm text-charcoal hover:bg-gray-50">Admin Panel</Link>}
              <button onClick={() => { setMobileOpen(false); logoutMutation.mutate(); }}
                className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-terracotta hover:bg-red-50">Logout</button>
            </>
          ) : (
            <div className="flex gap-2 pt-1">
              <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 btn-secondary text-sm justify-center">Log in</Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 btn-primary text-sm justify-center">Get Started</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
