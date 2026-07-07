import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { MOCK_ISSUES } from '../utils/api';
import IssueCard from '../components/IssueCard';
import StatCard from '../components/StatCard';
import { ClipboardList, Clock, CheckCircle, Zap, Upload, Camera } from 'lucide-react';

export default function OfficerDashboard() {
  const { user, addToast } = useApp();
  const [issues, setIssues] = useState(MOCK_ISSUES);
  const [filter, setFilter] = useState('all');
  const [proofModal, setProofModal] = useState(null);

  const filtered = filter === 'all' ? issues : issues.filter(i => i.status === filter);
  const pending = issues.filter(i => ['pending','assigned'].includes(i.status)).length;
  const inProgress = issues.filter(i => i.status === 'in_progress').length;
  const resolved = issues.filter(i => i.status === 'resolved').length;
  const escalated = issues.filter(i => ['escalated','critical_neglect'].includes(i.status)).length;

  const updateStatus = (issueId, status) => {
    setIssues(prev => prev.map(i =>
      i._id === issueId ? {
        ...i, status,
        timeline: [...i.timeline, { status, actor: user?.name || 'Officer', note: `Status updated to ${status}`, timestamp: new Date() }]
      } : i
    ));
    addToast(`Issue marked as ${status.replace('_', ' ')}`, 'success');
  };

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: '#0A0E1A' }}>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold mb-1" style={{ color: '#E8EAF0' }}>Officer Dashboard</h1>
          <p style={{ color: '#6B7A99' }}>Manage and resolve civic issues in your jurisdiction</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon="📋" label="Assigned" value={pending} color="#FFB800" />
          <StatCard icon="🔄" label="In Progress" value={inProgress} color="#00D4FF" />
          <StatCard icon="✅" label="Resolved" value={resolved} color="#00D97E" />
          <StatCard icon="⚡" label="Escalated" value={escalated} color="#FF3B5C" />
        </div>

        {/* Negligence Alert */}
        {escalated > 2 && (
          <div className="mb-6 p-4 rounded-xl flex items-center gap-3"
            style={{ background: 'rgba(255,59,92,0.1)', border: '1px solid rgba(255,59,92,0.3)' }}>
            <Zap size={20} style={{ color: '#FF3B5C' }} />
            <div>
              <p className="font-semibold text-sm" style={{ color: '#FF3B5C' }}>⚠️ Negligence Alert</p>
              <p className="text-xs" style={{ color: '#6B7A99' }}>
                {escalated} issues have been escalated due to non-resolution. Your negligence score is increasing.
              </p>
            </div>
          </div>
        )}

        {/* Filter tabs */}
        <div className="flex gap-1 mb-6 p-1 rounded-xl overflow-x-auto" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
          {[
            { id: 'all', label: 'All Issues' },
            { id: 'pending', label: '⏳ Pending' },
            { id: 'in_progress', label: '🔄 In Progress' },
            { id: 'escalated', label: '⚡ Escalated' },
            { id: 'critical_neglect', label: '🔴 Critical' },
            { id: 'resolved', label: '✅ Resolved' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className="px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all flex-shrink-0"
              style={{
                background: filter === f.id ? '#0F1629' : 'transparent',
                color: filter === f.id ? '#E8EAF0' : '#6B7A99',
                border: filter === f.id ? '1px solid #1E2A42' : 'none'
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Issues list with officer actions */}
        <div className="space-y-3">
          {filtered.map(issue => (
            <div key={issue._id} className="rounded-xl overflow-hidden" style={{ border: '1px solid #1E2A42' }}>
              <IssueCard issue={issue} compact />
              {/* Officer action bar */}
              <div className="px-4 py-3 flex items-center gap-2 flex-wrap" style={{ background: '#0F1629', borderTop: '1px solid #1E2A42' }}>
                <span className="text-xs font-medium mr-2" style={{ color: '#6B7A99' }}>Quick Actions:</span>
                {issue.status === 'pending' && (
                  <button
                    onClick={() => updateStatus(issue._id, 'in_progress')}
                    className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                    style={{ background: 'rgba(0,212,255,0.1)', color: '#00D4FF', border: '1px solid rgba(0,212,255,0.3)' }}
                  >
                    🔄 Start Work
                  </button>
                )}
                {issue.status === 'in_progress' && (
                  <button
                    onClick={() => setProofModal(issue._id)}
                    className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1"
                    style={{ background: 'rgba(0,217,126,0.1)', color: '#00D97E', border: '1px solid rgba(0,217,126,0.3)' }}
                  >
                    <Camera size={12} /> Upload Proof & Resolve
                  </button>
                )}
                {['pending', 'in_progress', 'assigned'].includes(issue.status) && (
                  <button
                    onClick={() => updateStatus(issue._id, 'assigned')}
                    className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                    style={{ background: 'rgba(123,97,255,0.1)', color: '#7B61FF', border: '1px solid rgba(123,97,255,0.3)' }}
                  >
                    📋 Accept
                  </button>
                )}
                <span className="ml-auto text-xs font-mono" style={{ color: '#1E2A42' }}>#{issue.issueId}</span>
              </div>

              {/* Proof upload modal (inline) */}
              {proofModal === issue._id && (
                <div className="px-4 py-4" style={{ background: '#0A0E1A', borderTop: '1px solid #1E2A42' }}>
                  <p className="text-sm font-medium mb-3" style={{ color: '#E8EAF0' }}>📸 Upload Resolution Proof</p>
                  <div className="flex gap-3">
                    <input className="civic-input flex-1" placeholder="Add resolution note..." />
                    <button
                      onClick={() => {
                        updateStatus(issue._id, 'resolved');
                        setProofModal(null);
                        addToast('Issue resolved with proof! Department stats updated.', 'success');
                      }}
                      className="btn-primary px-4 flex items-center gap-2"
                    >
                      <CheckCircle size={14} />
                      Confirm Resolved
                    </button>
                    <button onClick={() => setProofModal(null)} className="px-3 py-2 rounded-lg text-sm" style={{ background: '#1E2A42', color: '#6B7A99' }}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
