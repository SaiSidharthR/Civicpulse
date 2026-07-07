import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { MOCK_ISSUES, MOCK_LEADERBOARD } from '../utils/api';
import IssueCard from '../components/IssueCard';
import StatCard from '../components/StatCard';
import { Plus, Trophy, Star, Award, Target, TrendingUp } from 'lucide-react';

const BADGES = {
  civic_champion: { icon: '🏆', label: 'Civic Champion', color: '#FFB800' },
  issue_hunter: { icon: '🔍', label: 'Issue Hunter', color: '#00D4FF' },
  admin: { icon: '⚡', label: 'Admin', color: '#FF6B35' },
  founding_member: { icon: '🌟', label: 'Founding Member', color: '#7B61FF' }
};

export default function CitizenDashboard() {
  const { user } = useApp();
  const [myIssues, setMyIssues] = useState([]);
  const [leaderboard, setLeaderboard] = useState(MOCK_LEADERBOARD.topCitizens);
  const [tab, setTab] = useState('my-issues');

  useEffect(() => {
    setMyIssues(MOCK_ISSUES.slice(0, 4));
  }, []);

  const stats = {
    reported: myIssues.length,
    resolved: myIssues.filter(i => i.status === 'resolved').length,
    pending: myIssues.filter(i => ['pending','escalated'].includes(i.status)).length,
    points: user?.points || 340
  };

  const pointsToNext = 500 - (stats.points % 500);
  const progressPct = ((stats.points % 500) / 500) * 100;

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: '#0A0E1A' }}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="font-heading text-3xl font-bold mb-1" style={{ color: '#E8EAF0' }}>
              Hey, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p style={{ color: '#6B7A99' }}>Here's your civic impact dashboard</p>
          </div>
          <Link to="/report" className="btn-primary flex items-center gap-2">
            <Plus size={16} />
            Report Issue
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon="📋" label="Reports Filed" value={stats.reported} color="#00D4FF" />
          <StatCard icon="✅" label="Resolved" value={stats.resolved} color="#00D97E" />
          <StatCard icon="⏳" label="Pending" value={stats.pending} color="#FFB800" />
          <StatCard icon="⭐" label="Total Points" value={stats.points} color="#7B61FF" />
        </div>

        {/* Gamification Card */}
        <div className="rounded-xl p-6 mb-8 relative overflow-hidden" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full -mr-16 -mt-16 blur-3xl opacity-5"
            style={{ background: 'linear-gradient(135deg,#00D4FF,#7B61FF)' }} />
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
              style={{ background: 'linear-gradient(135deg,#00D4FF,#7B61FF)' }}>
              🏅
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-heading font-bold" style={{ color: '#E8EAF0' }}>Civic Hero Progress</h2>
                <span className="font-mono text-sm" style={{ color: '#00D4FF' }}>{stats.points} pts</span>
              </div>
              <p className="text-sm mb-3" style={{ color: '#6B7A99' }}>
                {pointsToNext} points to next rank · Keep reporting to level up!
              </p>
              <div className="h-2 rounded-full overflow-hidden mb-3" style={{ background: '#0F1629' }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${progressPct}%`, background: 'linear-gradient(90deg,#00D4FF,#7B61FF)' }}
                />
              </div>
              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                {(user?.badges || ['civic_champion']).map(badge => {
                  const b = BADGES[badge];
                  if (!b) return null;
                  return (
                    <span key={badge}
                      className="flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium"
                      style={{ background: `${b.color}22`, border: `1px solid ${b.color}44`, color: b.color }}>
                      {b.icon} {b.label}
                    </span>
                  );
                })}
                <span className="text-xs px-2 py-1 rounded-full" style={{ background: '#1E2A42', color: '#6B7A99' }}>
                  +10 pts per report
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 p-1 rounded-xl" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
          {[
            { id: 'my-issues', label: 'My Reports', icon: '📋' },
            { id: 'leaderboard', label: 'Leaderboard', icon: '🏆' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all"
              style={{
                background: tab === t.id ? '#0F1629' : 'transparent',
                color: tab === t.id ? '#E8EAF0' : '#6B7A99',
                border: tab === t.id ? '1px solid #1E2A42' : 'none'
              }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* My Issues */}
        {tab === 'my-issues' && (
          <div className="space-y-3 animate-fadeUp">
            {myIssues.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-4xl mb-4">📭</p>
                <p style={{ color: '#6B7A99' }}>No issues reported yet.</p>
                <Link to="/report" className="btn-primary inline-flex items-center gap-2 mt-4">
                  <Plus size={16} /> Report your first issue
                </Link>
              </div>
            ) : (
              myIssues.map(issue => <IssueCard key={issue._id} issue={issue} />)
            )}
          </div>
        )}

        {/* Leaderboard */}
        {tab === 'leaderboard' && (
          <div className="animate-fadeUp">
            <div className="rounded-xl overflow-hidden" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
              <div className="p-4 border-b flex items-center gap-2" style={{ borderColor: '#1E2A42' }}>
                <Trophy size={18} style={{ color: '#FFB800' }} />
                <h2 className="font-semibold" style={{ color: '#E8EAF0' }}>Top Civic Contributors</h2>
              </div>
              {leaderboard.map((citizen, i) => (
                <div key={citizen._id} className="flex items-center gap-4 px-4 py-3 border-b transition-all hover:bg-opacity-5" style={{ borderColor: '#1E2A42' }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
                    style={{
                      background: i === 0 ? 'rgba(255,184,0,0.2)' : i === 1 ? 'rgba(192,192,192,0.2)' : i === 2 ? 'rgba(205,127,50,0.2)' : '#1E2A42',
                      color: i === 0 ? '#FFB800' : i === 1 ? '#A0A0A0' : i === 2 ? '#CD7F32' : '#6B7A99'
                    }}>
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                  </div>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm"
                    style={{ background: 'linear-gradient(135deg,#00D4FF,#7B61FF)', color: '#fff' }}>
                    {citizen.name[0]}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm" style={{ color: '#E8EAF0' }}>{citizen.name}</p>
                    <p className="text-xs" style={{ color: '#6B7A99' }}>{citizen.reportsCount} reports</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {citizen.badges?.map(b => <span key={b} className="text-sm">{BADGES[b]?.icon}</span>)}
                    <span className="font-mono font-bold text-sm" style={{ color: '#00D4FF' }}>
                      {citizen.points} pts
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
