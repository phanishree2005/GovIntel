import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { SlidersHorizontal, Search, X, ChevronDown } from 'lucide-react';
import { schemesAPI } from '../services/api';
import SchemeCard, { SchemeCardSkeleton } from '../components/SchemeCard';
import { useAuthStore } from '../store';
import toast from 'react-hot-toast';

const CATEGORIES = ['agriculture','education','health','housing','women','youth','elderly','entrepreneur','pension','skill','financial','rural','urban'];
const CATEGORY_LABELS = { agriculture:'Agriculture',education:'Education',health:'Health',housing:'Housing',women:'Women',youth:'Youth',elderly:'Elderly',entrepreneur:'Entrepreneur',pension:'Pension',skill:'Skill',financial:'Financial',rural:'Rural',urban:'Urban' };
const OCCUPATIONS = ['farmer','student','entrepreneur','self-employed','daily wager','unemployed','worker','teacher','fisherman','artisan'];
const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi'];

export default function ResultsPage() {
  const location = useLocation();
  const { isAuthenticated, user } = useAuthStore();

  const [profile, setProfile] = useState(location.state?.profile || {});
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [mode, setMode] = useState(location.state?.profile ? 'match' : 'browse');

  // Browse all schemes
  const { data: browseData, isLoading: browseLoading } = useQuery({
    queryKey: ['schemes', { category, search, page }],
    queryFn: () => schemesAPI.list({ category: category || undefined, search: search || undefined, page, limit: 12 }),
    enabled: mode === 'browse',
    keepPreviousData: true,
  });

  // Match by profile
  const matchMutation = useMutation({
    mutationFn: () => schemesAPI.match(profile, { page, limit: 20 }),
  });

  useEffect(() => {
    if (mode === 'match' && Object.keys(profile).some(k => profile[k])) {
      matchMutation.mutate();
    }
  }, [mode, page]);

  const schemes = mode === 'match'
    ? (matchMutation.data?.data?.data || [])
    : (browseData?.data?.data || []);

  const total = mode === 'match'
    ? (matchMutation.data?.data?.pagination?.total || 0)
    : (browseData?.data?.pagination?.total || 0);

  const totalPages = Math.ceil(total / (mode === 'match' ? 20 : 12));
  const isLoading = mode === 'match' ? matchMutation.isPending : browseLoading;

  const savedIds = user?.savedSchemes?.map(s => s._id || s) || [];

  const handleProfileChange = (field, value) => {
    setProfile(p => ({ ...p, [field]: value || undefined }));
  };

  const runMatch = () => {
    setMode('match');
    setPage(1);
    matchMutation.mutate();
  };

  return (
    <div className="page-section py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-charcoal">
          {total > 0 ? `GovIntel found ${total} scheme${total !== 1 ? 's' : ''} matching your profile` : 'Browse All Schemes'}
        </h1>
        <p className="text-gray-500 text-sm mt-1">Filter by category, occupation, or income to narrow results.</p>
      </div>

      {/* Mode toggle */}
      <div className="flex gap-2 mb-6">
        <button onClick={() => { setMode('browse'); setPage(1); }}
          className={mode === 'browse' ? 'btn-primary text-sm' : 'btn-secondary text-sm'}>
          Browse All
        </button>
        <button onClick={runMatch}
          className={mode === 'match' ? 'btn-primary text-sm' : 'btn-secondary text-sm'}>
          Match My Profile
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar filters */}
        <aside className="lg:w-72 flex-shrink-0">
          <div className="card sticky top-24">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-charcoal flex items-center gap-2">
                <SlidersHorizontal size={16} className="text-indigo" /> Filters
              </h2>
              <button onClick={() => { setProfile({}); setCategory(''); setSearch(''); }}
                className="text-xs text-terracotta hover:underline">Clear all</button>
            </div>

            {/* Search */}
            <div className="mb-4">
              <label className="label">Search</label>
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={search} onChange={e => { setSearch(e.target.value); setMode('browse'); }}
                  placeholder="Search schemes..." className="input pl-9 text-sm" />
              </div>
            </div>

            {/* Category */}
            <div className="mb-4">
              <label className="label">Category</label>
              <select value={category} onChange={e => { setCategory(e.target.value); setMode('browse'); }}
                className="input text-sm appearance-none">
                <option value="">All Categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
              </select>
            </div>

            {/* Profile-based filters */}
            <div className="border-t border-gray-100 pt-4 mt-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Your Profile</p>

              <div className="mb-3">
                <label className="label text-xs">Occupation</label>
                <select value={profile.occupation || ''} onChange={e => handleProfileChange('occupation', e.target.value)}
                  className="input text-sm appearance-none">
                  <option value="">Any</option>
                  {OCCUPATIONS.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
                </select>
              </div>

              <div className="mb-3">
                <label className="label text-xs">Annual Income (₹)</label>
                <input type="number" value={profile.income || ''} onChange={e => handleProfileChange('income', Number(e.target.value) || undefined)}
                  placeholder="e.g. 250000" className="input text-sm" />
              </div>

              <div className="mb-3">
                <label className="label text-xs">Gender</label>
                <select value={profile.gender || ''} onChange={e => handleProfileChange('gender', e.target.value)}
                  className="input text-sm appearance-none">
                  <option value="">Any</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="label text-xs">State</label>
                <select value={profile.state || ''} onChange={e => handleProfileChange('state', e.target.value)}
                  className="input text-sm appearance-none">
                  <option value="">All India</option>
                  {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="mb-4">
                <label className="label text-xs">Category</label>
                <select value={profile.category || ''} onChange={e => handleProfileChange('category', e.target.value)}
                  className="input text-sm appearance-none">
                  <option value="">Any</option>
                  {['general','sc','st','obc','ews'].map(c => <option key={c} value={c}>{c.toUpperCase()}</option>)}
                </select>
              </div>

              <button onClick={runMatch} className="btn-primary w-full text-sm justify-center">
                Find Matching Schemes
              </button>
            </div>
          </div>
        </aside>

        {/* Results grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array(6).fill(0).map((_, i) => <SchemeCardSkeleton key={i} />)}
            </div>
          ) : schemes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="font-display font-bold text-xl text-charcoal mb-2">No Schemes Found</h3>
              <p className="text-gray-500 text-sm max-w-sm">
                GovIntel couldn't find schemes for this profile — try adjusting your details.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {schemes.map(s => <SchemeCard key={s._id} scheme={s} savedIds={savedIds} />)}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                    className="btn-secondary text-sm disabled:opacity-40">← Prev</button>
                  <span className="text-sm text-gray-500">{page} / {totalPages}</span>
                  <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
                    className="btn-secondary text-sm disabled:opacity-40">Next →</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
