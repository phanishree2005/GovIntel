import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink, Bookmark, BookmarkCheck, CheckCircle, FileText, Info, Zap } from 'lucide-react';
import { schemesAPI } from '../services/api';
import { useAuthStore } from '../store';
import toast from 'react-hot-toast';

const CATEGORY_LABELS = { agriculture:'🌾 Agriculture',education:'📚 Education',health:'🏥 Health',housing:'🏠 Housing',women:'👩 Women',youth:'🎯 Youth',elderly:'👴 Elderly',entrepreneur:'🚀 Entrepreneur',pension:'🧓 Pension',skill:'🔧 Skill',financial:'💰 Financial',rural:'🌿 Rural',urban:'🏙️ Urban' };

function DetailSkeleton() {
  return (
    <div className="page-section py-8 max-w-4xl">
      <div className="skeleton h-4 w-24 mb-6" />
      <div className="card space-y-4">
        <div className="skeleton h-6 w-32 rounded-full" />
        <div className="skeleton h-8 w-3/4" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-5/6" />
        <div className="skeleton h-28 w-full rounded-xl mt-4" />
      </div>
    </div>
  );
}

export default function SchemeDetailPage() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuthStore();

  const { data, isLoading, error } = useQuery({
    queryKey: ['scheme', id],
    queryFn: () => schemesAPI.getById(id),
    staleTime: 10 * 60 * 1000,
  });

  const scheme = data?.data?.data;
  const savedIds = user?.savedSchemes?.map(s => s._id || s) || [];
  const isSaved = scheme && savedIds.includes(scheme._id);

  const bookmarkMutation = useMutation({
    mutationFn: () => schemesAPI.bookmark(scheme._id),
    onSuccess: (res) => { toast.success(res.data.message); queryClient.invalidateQueries(['profile']); },
    onError: () => toast.error('Could not update bookmark.'),
  });

  const handleBookmark = () => {
    if (!isAuthenticated) { toast('Please log in to save schemes.', { icon: '🔒' }); return; }
    bookmarkMutation.mutate();
  };

  if (isLoading) return <DetailSkeleton />;
  if (error || !scheme) return (
    <div className="page-section py-20 text-center">
      <p className="text-gray-500">Scheme not found.</p>
      <Link to="/results" className="btn-primary mt-4 inline-flex">Browse Schemes</Link>
    </div>
  );

  const eligibility = scheme.eligibility || {};

  return (
    <div className="page-section py-8 max-w-4xl animate-fade-in">
      <Link to="/results" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-indigo mb-6 transition-colors">
        <ArrowLeft size={15} /> Back to results
      </Link>

      {/* Header card */}
      <div className="card mb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1">
            <span className="badge badge-indigo mb-3">
              {CATEGORY_LABELS[scheme.category] || scheme.category}
            </span>
            <h1 className="font-display text-2xl font-bold text-charcoal leading-snug mb-3">
              {scheme.name}
            </h1>
            <p className="text-gray-600 leading-relaxed">{scheme.description}</p>
          </div>
          <button onClick={handleBookmark} disabled={bookmarkMutation.isPending}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all ${isSaved ? 'bg-indigo-50 border-indigo text-indigo' : 'bg-white border-gray-200 text-gray-600 hover:border-indigo hover:text-indigo'}`}>
            {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
            {isSaved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Key Benefit */}
        <div className="card border-l-4 border-forest">
          <div className="flex items-center gap-2 mb-2">
            <Zap size={16} className="text-forest" />
            <h2 className="font-semibold text-charcoal">Key Benefits</h2>
          </div>
          <p className="text-gray-700 text-sm leading-relaxed">{scheme.benefits}</p>
        </div>

        {/* Eligibility */}
        <div className="card">
          <div className="flex items-center gap-2 mb-3">
            <Info size={16} className="text-indigo" />
            <h2 className="font-semibold text-charcoal">Eligibility</h2>
          </div>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-gray-50">
              {eligibility.minIncome !== undefined && (
                <tr>
                  <td className="py-1.5 text-gray-500 pr-4 font-medium w-1/2">Income Range</td>
                  <td className="py-1.5 text-charcoal font-semibold">
                    ₹{(eligibility.minIncome || 0).toLocaleString('en-IN')} –{' '}
                    {eligibility.maxIncome >= 10000000 ? 'No limit' : `₹${eligibility.maxIncome?.toLocaleString('en-IN')}`}
                  </td>
                </tr>
              )}
              {eligibility.gender && eligibility.gender !== 'all' && (
                <tr>
                  <td className="py-1.5 text-gray-500 pr-4 font-medium">Gender</td>
                  <td className="py-1.5 text-charcoal capitalize font-semibold">{eligibility.gender}</td>
                </tr>
              )}
              {eligibility.occupations?.length > 0 && (
                <tr>
                  <td className="py-1.5 text-gray-500 pr-4 font-medium align-top">Occupations</td>
                  <td className="py-1.5 text-charcoal font-semibold capitalize">{eligibility.occupations.join(', ')}</td>
                </tr>
              )}
              {eligibility.categories?.length > 0 && !eligibility.categories.includes('all') && (
                <tr>
                  <td className="py-1.5 text-gray-500 pr-4 font-medium">Category</td>
                  <td className="py-1.5 text-charcoal font-semibold uppercase">{eligibility.categories.join(', ')}</td>
                </tr>
              )}
              {eligibility.minAge !== undefined && (
                <tr>
                  <td className="py-1.5 text-gray-500 pr-4 font-medium">Age</td>
                  <td className="py-1.5 text-charcoal font-semibold">{eligibility.minAge}–{eligibility.maxAge} years</td>
                </tr>
              )}
              {eligibility.states?.length > 0 && (
                <tr>
                  <td className="py-1.5 text-gray-500 pr-4 font-medium align-top">States</td>
                  <td className="py-1.5 text-charcoal font-semibold">{eligibility.states.join(', ')}</td>
                </tr>
              )}
              {eligibility.states?.length === 0 && (
                <tr>
                  <td className="py-1.5 text-gray-500 pr-4 font-medium">Coverage</td>
                  <td className="py-1.5 text-forest font-semibold">All India</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Documents + Process */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {scheme.requiredDocuments?.length > 0 && (
          <div className="card">
            <div className="flex items-center gap-2 mb-3">
              <FileText size={16} className="text-indigo" />
              <h2 className="font-semibold text-charcoal">Required Documents</h2>
            </div>
            <ul className="space-y-2">
              {scheme.requiredDocuments.map((doc, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                  <CheckCircle size={15} className="text-forest mt-0.5 flex-shrink-0" /> {doc}
                </li>
              ))}
            </ul>
          </div>
        )}

        {scheme.applicationProcess && (
          <div className="card">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle size={16} className="text-forest" />
              <h2 className="font-semibold text-charcoal">How to Apply</h2>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed">{scheme.applicationProcess}</p>
          </div>
        )}
      </div>

      {/* Apply CTA */}
      {scheme.officialLink && (
        <div className="card bg-indigo text-white flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="font-semibold text-white/90 text-sm mb-0.5">Ready to apply?</p>
            <p className="text-white/70 text-xs">Visit the official government portal to begin your application.</p>
          </div>
          <a href={scheme.officialLink} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-white text-indigo font-semibold text-sm px-5 py-2.5 rounded-xl hover:bg-indigo-50 transition-colors flex-shrink-0">
            Apply Now <ExternalLink size={14} />
          </a>
        </div>
      )}
    </div>
  );
}
