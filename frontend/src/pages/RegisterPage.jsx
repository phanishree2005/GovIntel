import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Eye, EyeOff, Shield, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';
import { useAuthStore } from '../store';

const Logo = () => (
  <div className="flex items-center justify-center gap-3 mb-2">
    <div className="w-10 h-10 rounded-xl bg-indigo flex items-center justify-center shadow-glow">
      <Shield size={20} className="text-white" />
    </div>
    <span className="font-display text-2xl font-bold">
      <span className="text-charcoal">Gov</span><span className="text-indigo">Intel</span>
    </span>
  </div>
);

const PERKS = [
  'Save schemes to your personal library',
  'Get personalized recommendations',
  'Track your application history',
];

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();
  const setUser = useAuthStore(s => s.setUser);

  const mutation = useMutation({
    mutationFn: authAPI.register,
    onSuccess: (res) => {
      setUser(res.data.data.user);
      toast.success(res.data.message);
      navigate('/');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Registration failed.'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error('Please fill in all fields.'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters.'); return; }
    mutation.mutate(form);
  };

  return (
    <div className="min-h-[calc(100vh-65px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-slide-up">
        <div className="card shadow-card-hover">
          <div className="text-center mb-7">
            <Logo />
            <h1 className="font-display text-xl font-bold text-charcoal mt-4">Create your account</h1>
            <p className="text-gray-500 text-sm mt-1">Join thousands discovering their eligible schemes</p>
          </div>

          {/* Perks */}
          <div className="bg-indigo-50 rounded-xl p-4 mb-6 space-y-2">
            {PERKS.map((p, i) => (
              <div key={i} className="flex items-center gap-2.5 text-sm text-indigo-700">
                <Check size={14} className="text-forest flex-shrink-0" /> {p}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label" htmlFor="reg-name">Full name</label>
              <input id="reg-name" type="text" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Priya Sharma" className="input" autoComplete="name" />
            </div>

            <div>
              <label className="label" htmlFor="reg-email">Email address</label>
              <input id="reg-email" type="email" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com" className="input" autoComplete="email" />
            </div>

            <div>
              <label className="label" htmlFor="reg-password">Password</label>
              <div className="relative">
                <input id="reg-password" type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="Minimum 6 characters" className="input pr-11" />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo transition-colors">
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={mutation.isPending}
              className="btn-primary w-full justify-center mt-2 py-3">
              {mutation.isPending ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo font-semibold hover:underline">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
