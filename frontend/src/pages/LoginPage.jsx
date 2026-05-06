import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Eye, EyeOff, Shield } from 'lucide-react';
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

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();
  const setUser = useAuthStore(s => s.setUser);

  const mutation = useMutation({
    mutationFn: authAPI.login,
    onSuccess: (res) => {
      const { user, isFirstLogin } = res.data.data;
      setUser(user);
      toast.success(res.data.message);
      navigate('/');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Login failed.'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Please fill in all fields.'); return; }
    mutation.mutate(form);
  };

  return (
    <div className="min-h-[calc(100vh-65px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-slide-up">
        <div className="card shadow-card-hover">
          <div className="text-center mb-8">
            <Logo />
            <h1 className="font-display text-xl font-bold text-charcoal mt-4">Welcome back</h1>
            <p className="text-gray-500 text-sm mt-1">Log in to discover your eligible schemes</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label" htmlFor="login-email">Email address</label>
              <input id="login-email" type="email" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com" className="input" autoComplete="email" />
            </div>

            <div>
              <label className="label" htmlFor="login-password">Password</label>
              <div className="relative">
                <input id="login-password" type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="Your password" className="input pr-11" autoComplete="current-password" />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo transition-colors">
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={mutation.isPending}
              className="btn-primary w-full justify-center mt-2 py-3">
              {mutation.isPending ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo font-semibold hover:underline">Create one free</Link>
          </p>

          <div className="mt-6 pt-5 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400">
              By continuing, you agree to GovIntel's Terms and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
