import { useState, useEffect } from 'react';
import { MOCK_ISSUES, MOCK_DEPARTMENTS, MOCK_ANALYTICS } from '../utils/api';
import IssueCard from '../components/IssueCard';
import StatCard from '../components/StatCard';
import { useApp } from '../context/AppContext';
import { Shield, Users, Zap, Settings, Play, BarChart2, AlertTriangle } from 'lucide-react';

export default function AdminPanel() {
  const { addToast } = useApp();
  const [issues, setIssues] = useState(MOCK_ISSUES);
  const [departments, setDepartments] = useState(MOCK_DEPARTMENTS);
  const [tab, setTab] = useState('overview');
  const [escalating, setEscalating] = useState(false);

  const totalIssues = issues.length;
  const pending = issues.filter(i => i.status === 'pending').length;
  const escalated = issues.filter(i => i.status === 'escalated').length;
  const critical = issues.filter(i => i.status === 'critical_neglect').length;
  const resolved = issues.filter(i => i.status === 'resolved').length;

  const runEscalationEngine = () => {
    setEscalating(true);
    setTimeout(() => {
      let escalatedCount = 0;
      setIssues(prev => prev.map(issue => {
        const hoursOld = (Date.now() - new Date(issue.createdAt)) / (1000 * 60 * 60);
        if (issue.status === 'pending' && hoursOld >= 24 && issue.escalationLevel === 0) {
          escalatedCount++;
          return { ...issue, status: 'escalated', escalationLevel: 1 };
        }
        return issue;
      }));
      setEscalating(false);
      addToast(`Escalation engine ran: ${escalatedCount} issues escalated`, 'success');
    }, 2000);
  };

  const TABS = [
    { id: 'overview', label: '📊 Overview', icon: BarChart2 },
    { id: 'issues', label: '📋 All Issues', icon: AlertTriangle },
    { id: 'departments', label: '🏛️ Departments', icon: Shield },
    { id: 'escalation', label: '⚡ Escalation', icon: Zap },
  ];

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: '#0A0E1A' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Shield size={20} style={{ color: '#FF6B35' }} />
              <h1 className="font-heading text-3xl font-bold" style={{ color: '#E8EAF0' }}>Admin Panel</h1>
            </div>
            <p style={{ color: '#6B7A99' }}>CivicPulse System Administration</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full"
              style={{ background: 'rgba(0,217,126,0.1)', color: '#00D97E', border: '1px solid rgba(0,217,126,0.3)' }}>
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#00D97E' }} />
              System Online
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <StatCard icon="📋" label="Total Issues" value={totalIssues} color="#00D4FF" />
          <StatCard icon="⏳" label="Pending" value={pending} color="#FFB800" />
          <StatCard icon="⚡" label="Escalated" value={escalated} color="#FF6B35" />
          <StatCard icon="🔴" label="Critical" value={critical} color="#FF3B5C" />
          <StatCard icon="✅" label="Resolved" value={resolved} color="#00D97E" />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 p-1 rounded-xl overflow-x-auto" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className="px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all flex-shrink-0"
              style={{
                background: tab === t.id ? '#0F1629' : 'transparent',
                color: tab === t.id ? '#E8EAF0' : '#6B7A99',
                border: tab === t.id ? '1px solid #1E2A42' : 'none'
              }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {tab === 'overview' && (
          <div className="animate-fadeUp space-y-6">
            {/* Critical issues alert */}
            {critical > 0 && (
              <div className="p-5 rounded-xl" style={{ background: 'rgba(255,59,92,0.05)', border: '1px solid rgba(255,59,92,0.3)' }}>
                <h3 className="font-semibold mb-3 flex items-center gap-2" style={{ color: '#FF3B5C' }}>
                  🚨 Critical Neglect Issues — Requires Immediate Action
                </h3>
                <div className="space-y-3">
                  {issues.filter(i => i.status === 'critical_neglect').map(issue => (
                    <IssueCard key={issue._id} issue={issue} compact />
                  ))}
                </div>
              </div>
            )}

            {/* Department overview */}
            <div className="rounded-xl overflow-hidden" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
              <div className="p-5 border-b" style={{ borderColor: '#1E2A42' }}>
                <h2 className="font-semibold" style={{ color: '#E8EAF0' }}>🏛️ Department Quick Status</h2>
              </div>
              <div className="divide-y" style={{ borderColor: '#1E2A42' }}>
                {departments.map(dept => (
                  <div key={dept._id} className="flex items-center gap-4 px-5 py-4">
                    <div className="flex-1">
                      <p className="text-sm font-medium" style={{ color: '#E8EAF0' }}>{dept.name}</p>
                      <p className="text-xs" style={{ color: '#6B7A99' }}>{dept.pendingIssues} pending · {dept.totalIssues} total</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-xs" style={{ color: '#6B7A99' }}>Resolution</p>
                        <p className="font-bold text-sm" style={{ color: dept.resolutionRate >= 70 ? '#00D97E' : '#FFB800' }}>
                          {dept.resolutionRate}%
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs" style={{ color: '#6B7A99' }}>Negligence</p>
                        <p className="font-bold text-sm" style={{ color: dept.negligenceScore >= 7 ? '#FF3B5C' : dept.negligenceScore >= 4 ? '#FFB800' : '#00D97E' }}>
                          {dept.negligenceScore}/10
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Issues Tab */}
        {tab === 'issues' && (
          <div className="animate-fadeUp space-y-3">
            {issues.map(issue => (
              <div key={issue._id}>
                <IssueCard issue={issue} />
              </div>
            ))}
          </div>
        )}

        {/* Departments Tab */}
        {tab === 'departments' && (
          <div className="animate-fadeUp">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {departments.map(dept => (
                <div key={dept._id} className="rounded-xl p-5" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold" style={{ color: '#E8EAF0' }}>{dept.name}</h3>
                      <p className="text-xs font-mono" style={{ color: '#6B7A99' }}>{dept.code}</p>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full"
                      style={{ background: dept.resolutionRate >= 70 ? 'rgba(0,217,126,0.1)' : 'rgba(255,184,0,0.1)', color: dept.resolutionRate >= 70 ? '#00D97E' : '#FFB800', border: `1px solid ${dept.resolutionRate >= 70 ? 'rgba(0,217,126,0.3)' : 'rgba(255,184,0,0.3)'}` }}>
                      {dept.resolutionRate >= 70 ? '✅ Good' : '⚠️ Needs Improvement'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    {[
                      { label: 'Total', value: dept.totalIssues, color: '#00D4FF' },
                      { label: 'Resolved', value: dept.resolvedIssues, color: '#00D97E' },
                      { label: 'Pending', value: dept.pendingIssues, color: '#FFB800' }
                    ].map(s => (
                      <div key={s.label} className="text-center p-2 rounded-lg" style={{ background: '#0F1629' }}>
                        <p className="font-bold" style={{ color: s.color }}>{s.value}</p>
                        <p className="text-xs" style={{ color: '#6B7A99' }}>{s.label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span style={{ color: '#6B7A99' }}>Resolution Rate</span>
                      <span style={{ color: '#E8EAF0' }}>{dept.resolutionRate}%</span>
                    </div>
                    <div className="h-1.5 rounded-full" style={{ background: '#0F1629' }}>
                      <div className="h-full rounded-full transition-all" style={{ width: `${dept.resolutionRate}%`, background: 'linear-gradient(90deg,#00D4FF,#00D97E)' }} />
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span style={{ color: '#6B7A99' }}>Negligence Score</span>
                      <span style={{ color: dept.negligenceScore >= 7 ? '#FF3B5C' : '#6B7A99' }}>{dept.negligenceScore}/10</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Escalation Tab */}
        {tab === 'escalation' && (
          <div className="animate-fadeUp space-y-6">
            <div className="rounded-xl p-6" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
              <h2 className="font-semibold mb-4 flex items-center gap-2" style={{ color: '#E8EAF0' }}>
                <Zap size={18} style={{ color: '#FF6B35' }} />
                Auto-Escalation Engine Control
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {[
                  { time: '24 Hours', from: 'Ward Officer', to: 'Zone Officer', color: '#FFB800', count: issues.filter(i => { const h = (Date.now() - new Date(i.createdAt)) / 3600000; return h >= 24 && h < 72 && i.status === 'pending'; }).length },
                  { time: '72 Hours', from: 'Zone Officer', to: 'Commissioner', color: '#FF6B35', count: issues.filter(i => { const h = (Date.now() - new Date(i.createdAt)) / 3600000; return h >= 72 && h < 168 && i.status !== 'resolved'; }).length },
                  { time: '7 Days', from: 'Commissioner', to: 'State Authority', color: '#FF3B5C', count: issues.filter(i => { const h = (Date.now() - new Date(i.createdAt)) / 3600000; return h >= 168 && i.status !== 'resolved'; }).length },
                ].map(level => (
                  <div key={level.time} className="rounded-xl p-4" style={{ background: `${level.color}11`, border: `1px solid ${level.color}33` }}>
                    <p className="font-mono font-bold mb-1" style={{ color: level.color }}>{level.time}</p>
                    <p className="text-xs mb-2" style={{ color: '#6B7A99' }}>{level.from} → {level.to}</p>
                    <p className="text-2xl font-bold" style={{ color: level.color }}>{level.count}</p>
                    <p className="text-xs" style={{ color: '#6B7A99' }}>ready to escalate</p>
                  </div>
                ))}
              </div>
              <button
                onClick={runEscalationEngine}
                disabled={escalating}
                className="btn-primary flex items-center gap-2"
              >
                {escalating ? (
                  <><div className="w-4 h-4 border-2 rounded-full animate-spin" style={{ borderColor: '#fff', borderTopColor: 'transparent' }} />Running Engine...</>
                ) : (
                  <><Play size={16} />Run Escalation Engine Now</>
                )}
              </button>
              <p className="text-xs mt-3" style={{ color: '#6B7A99' }}>
                Engine runs automatically every hour. Manual trigger for demo purposes.
              </p>
            </div>

            {/* Escalated issues */}
            <div className="space-y-3">
              <h3 className="font-semibold" style={{ color: '#E8EAF0' }}>Currently Escalated Issues</h3>
              {issues.filter(i => ['escalated', 'critical_neglect'].includes(i.status)).map(issue => (
                <IssueCard key={issue._id} issue={issue} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
