import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck, ExternalLink, Award } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { schemesAPI } from '../services/api';
import { useAuthStore } from '../store';
import clsx from 'clsx';

const CATEGORY_COLORS = {
  agriculture: 'badge-green',
  education: 'badge-indigo',
  health: 'badge-orange',
  housing: 'badge-indigo',
  women: 'badge-orange',
  youth: 'badge-indigo',
  elderly: 'badge-gray',
  entrepreneur: 'badge-indigo',
  pension: 'badge-gray',
  skill: 'badge-green',
  financial: 'badge-indigo',
  rural: 'badge-green',
  urban: 'badge-indigo',
};

const CATEGORY_LABELS = {
  agriculture: '🌾 Agriculture', education: '📚 Education', health: '🏥 Health',
  housing: '🏠 Housing', women: '👩 Women', youth: '🎯 Youth', elderly: '👴 Elderly',
  entrepreneur: '🚀 Entrepreneur', pension: '🧓 Pension', skill: '🔧 Skill',
  financial: '💰 Financial', rural: '🌿 Rural', urban: '🏙️ Urban',
};

export default function SchemeCard({ scheme, savedIds = [], compact = false }) {
  const { isAuthenticated, user } = useAuthStore();
  const queryClient = useQueryClient();
  const isSaved = savedIds.includes(scheme._id);

  const bookmarkMutation = useMutation({
    mutationFn: () => schemesAPI.bookmark(scheme._id),
    onSuccess: (res) => {
      toast.success(res.data.message);
      queryClient.invalidateQueries(['profile']);
    },
    onError: () => toast.error('Could not update bookmark. Please try again.'),
  });

  const handleBookmark = (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast('Please log in to save schemes.', { icon: '🔒' }); return; }
    bookmarkMutation.mutate();
  };

  const scoreColor = scheme.relevanceScore >= 80 ? 'bg-forest'
    : scheme.relevanceScore >= 60 ? 'bg-indigo'
    : 'bg-gray-300';

  return (
    <Link to={`/schemes/${scheme._id}`} className="card-hover group block">
      <div className="flex items-start justify-between gap-3 mb-3">
        <span className={clsx('badge', CATEGORY_COLORS[scheme.category] || 'badge-gray')}>
          {CATEGORY_LABELS[scheme.category] || scheme.category}
        </span>
        <button
          onClick={handleBookmark}
          disabled={bookmarkMutation.isPending}
          className="flex-shrink-0 p-1.5 rounded-lg hover:bg-indigo-50 text-gray-400 hover:text-indigo transition-all duration-200"
          aria-label={isSaved ? 'Remove bookmark' : 'Save scheme'}
        >
          {isSaved ? <BookmarkCheck size={17} className="text-indigo" /> : <Bookmark size={17} />}
        </button>
      </div>

      <h3 className="font-display font-semibold text-charcoal text-base leading-snug mb-2 group-hover:text-indigo transition-colors line-clamp-2">
        {scheme.name}
      </h3>

      {!compact && (
        <p className="text-sm text-gray-500 leading-relaxed line-clamp-2 mb-4">
          {scheme.description}
        </p>
      )}

      <div className="bg-indigo-50 rounded-xl px-3 py-2 mb-4">
        <p className="text-xs text-indigo-600 font-semibold uppercase tracking-wide mb-0.5">Key Benefit</p>
        <p className="text-sm text-charcoal font-medium line-clamp-2">{scheme.benefits}</p>
      </div>

      {scheme.relevanceScore !== undefined && (
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="flex items-center gap-1 text-gray-500 font-medium">
              <Award size={12} className="text-indigo" /> Relevance
            </span>
            <span className="font-bold text-charcoal">{scheme.relevanceScore}%</span>
          </div>
          <div className="score-bar">
            <div className={clsx('score-fill', scoreColor)} style={{ width: `${scheme.relevanceScore}%` }} />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">
          {scheme.requiredDocuments?.length || 0} docs required
        </span>
        <span className="text-xs font-medium text-indigo flex items-center gap-1 group-hover:gap-1.5 transition-all">
          View details <ExternalLink size={11} />
        </span>
      </div>
    </Link>
  );
}

export function SchemeCardSkeleton() {
  return (
    <div className="card space-y-3">
      <div className="skeleton h-5 w-24 rounded-full" />
      <div className="skeleton h-5 w-full" />
      <div className="skeleton h-4 w-4/5" />
      <div className="skeleton h-14 w-full rounded-xl" />
      <div className="skeleton h-3 w-full" />
      <div className="flex justify-between">
        <div className="skeleton h-3 w-20" />
        <div className="skeleton h-3 w-16" />
      </div>
    </div>
  );
}
