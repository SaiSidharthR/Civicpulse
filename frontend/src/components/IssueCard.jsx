import { Link } from 'react-router-dom';
import { MapPin, ThumbsUp, Clock, ArrowUpRight, AlertTriangle, Zap } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const CATEGORY_ICONS = {
  pothole: '🕳️', garbage: '🗑️', streetlight: '💡',
  water_leak: '💧', sewage: '🚰', encroachment: '🚧',
  noise: '📢', traffic: '🚦', other: '⚠️'
};

const ESCALATION_LEVELS = ['Ward', 'Zone', 'City', 'State'];

export default function IssueCard({ issue, compact = false }) {
  const timeAgo = formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true });

  return (
    <Link to={`/issue/${issue._id}`}>
      <div
        className="rounded-xl p-4 transition-all hover:scale-[1.01] hover:shadow-xl cursor-pointer group relative overflow-hidden"
        style={{ background: '#141B2D', border: '1px solid #1E2A42' }}
      >
        {/* Critical neglect pulse */}
        {issue.status === 'critical_neglect' && (
          <div className="absolute inset-0 rounded-xl opacity-5" style={{ background: '#FF3B5C', animation: 'pulse 2s infinite' }} />
        )}

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            {/* Category icon */}
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
              style={{ background: '#0F1629' }}>
              {CATEGORY_ICONS[issue.category] || '⚠️'}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium status-${issue.status}`}>
                  {issue.status.replace('_', ' ').toUpperCase()}
                </span>
                <span className={`text-xs font-semibold priority-${issue.priority}`}>
                  {issue.priority === 'critical' && '🔴'} {issue.priority.toUpperCase()}
                </span>
                {issue.escalationLevel > 0 && (
                  <span className="text-xs px-2 py-0.5 rounded-full flex items-center gap-1"
                    style={{ background: 'rgba(255,107,53,0.15)', color: '#FF6B35', border: '1px solid rgba(255,107,53,0.3)' }}>
                    <Zap size={10} />
                    L{issue.escalationLevel} · {ESCALATION_LEVELS[issue.escalationLevel]}
                  </span>
                )}
              </div>

              <h3 className="font-semibold text-sm leading-snug mb-1 group-hover:text-blue-300 transition-colors line-clamp-2"
                style={{ color: '#E8EAF0' }}>
                {issue.title}
              </h3>

              {!compact && (
                <p className="text-xs line-clamp-1 mb-2" style={{ color: '#6B7A99' }}>
                  {issue.description}
                </p>
              )}

              <div className="flex items-center gap-3 text-xs" style={{ color: '#6B7A99' }}>
                <span className="flex items-center gap-1">
                  <MapPin size={11} />
                  {issue.location?.zone || issue.location?.address?.split(',')[0]}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={11} />
                  {timeAgo}
                </span>
                <span className="flex items-center gap-1">
                  <ThumbsUp size={11} />
                  {issue.voteCount || 0}
                </span>
              </div>
            </div>
          </div>

          <ArrowUpRight size={16} className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ color: '#00D4FF' }} />
        </div>

        {/* AI confidence bar */}
        {issue.aiAnalysis && !compact && (
          <div className="mt-3 pt-3 border-t" style={{ borderColor: '#1E2A42' }}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span style={{ color: '#6B7A99' }}>AI Confidence</span>
              <span className="font-mono" style={{ color: '#00D4FF' }}>
                {Math.round((issue.aiAnalysis.confidence || 0) * 100)}%
              </span>
            </div>
            <div className="h-1 rounded-full overflow-hidden" style={{ background: '#0F1629' }}>
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.round((issue.aiAnalysis.confidence || 0) * 100)}%`,
                  background: 'linear-gradient(90deg, #00D4FF, #7B61FF)'
                }}
              />
            </div>
          </div>
        )}

        {/* Department */}
        {issue.department && (
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs" style={{ color: '#6B7A99' }}>
              🏛️ {issue.department.name || issue.department}
            </span>
            {issue.issueId && (
              <span className="text-xs font-mono" style={{ color: '#1E2A42' }}>#{issue.issueId}</span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
