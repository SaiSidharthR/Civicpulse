import { useState, useEffect } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { MOCK_ANALYTICS, MOCK_DEPARTMENTS } from '../utils/api';
import StatCard from '../components/StatCard';
import { BarChart2, TrendingUp, AlertTriangle, Shield, Zap } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler);

const CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#6B7A99', font: { family: 'DM Sans' } } },
    tooltip: {
      backgroundColor: '#141B2D',
      borderColor: '#1E2A42',
      borderWidth: 1,
      titleColor: '#E8EAF0',
      bodyColor: '#6B7A99'
    }
  },
  scales: {
    x: { ticks: { color: '#6B7A99' }, grid: { color: '#1E2A4244' } },
    y: { ticks: { color: '#6B7A99' }, grid: { color: '#1E2A4244' } }
  }
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

export default function Analytics() {
  const [data, setData] = useState(MOCK_ANALYTICS);
  const [departments, setDepartments] = useState(MOCK_DEPARTMENTS);

  const categoryChartData = {
    labels: data.categoryStats.map(c => c._id.replace('_', ' ')),
    datasets: [{
      label: 'Issues by Category',
      data: data.categoryStats.map(c => c.count),
      backgroundColor: ['#FF3B5C99', '#FFB80099', '#00D4FF99', '#7B61FF99', '#00D97E99', '#FF6B3599'],
      borderColor: ['#FF3B5C', '#FFB800', '#00D4FF', '#7B61FF', '#00D97E', '#FF6B35'],
      borderWidth: 2,
      borderRadius: 8,
    }]
  };

  const trendChartData = {
    labels: MONTHS,
    datasets: [
      {
        label: 'Reported',
        data: data.monthlyTrend.map(m => m.count),
        borderColor: '#00D4FF',
        backgroundColor: 'rgba(0,212,255,0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#00D4FF',
        pointRadius: 4
      },
      {
        label: 'Resolved',
        data: data.monthlyTrend.map(m => m.resolved),
        borderColor: '#00D97E',
        backgroundColor: 'rgba(0,217,126,0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#00D97E',
        pointRadius: 4
      }
    ]
  };

  const statusDoughnut = {
    labels: ['Pending', 'In Progress', 'Resolved', 'Critical Neglect'],
    datasets: [{
      data: [data.overview.pending, data.overview.inProgress, data.overview.resolved, data.overview.critical],
      backgroundColor: ['#FFB80022', '#00D4FF22', '#00D97E22', '#FF3B5C22'],
      borderColor: ['#FFB800', '#00D4FF', '#00D97E', '#FF3B5C'],
      borderWidth: 2
    }]
  };

  const deptBarData = {
    labels: departments.map(d => d.code),
    datasets: [
      {
        label: 'Resolution Rate %',
        data: departments.map(d => d.resolutionRate),
        backgroundColor: departments.map(d => d.resolutionRate >= 70 ? '#00D97E44' : d.resolutionRate >= 50 ? '#FFB80044' : '#FF3B5C44'),
        borderColor: departments.map(d => d.resolutionRate >= 70 ? '#00D97E' : d.resolutionRate >= 50 ? '#FFB800' : '#FF3B5C'),
        borderWidth: 2,
        borderRadius: 8
      },
      {
        label: 'Negligence Score',
        data: departments.map(d => d.negligenceScore),
        backgroundColor: '#FF3B5C22',
        borderColor: '#FF3B5C',
        borderWidth: 2,
        borderRadius: 8
      }
    ]
  };

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: '#0A0E1A' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold mb-2" style={{ color: '#E8EAF0' }}>
            📊 Analytics & Transparency
          </h1>
          <p style={{ color: '#6B7A99' }}>Real-time civic performance metrics — updated every hour</p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <StatCard icon="📋" label="Total Issues" value={data.overview.total} color="#00D4FF" />
          <StatCard icon="⏳" label="Pending" value={data.overview.pending} color="#FFB800" />
          <StatCard icon="🔄" label="In Progress" value={data.overview.inProgress} color="#7B61FF" />
          <StatCard icon="✅" label="Resolved" value={data.overview.resolved} color="#00D97E" />
          <StatCard icon="🔴" label="Critical" value={data.overview.critical} color="#FF3B5C" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon="⏱️" label="Avg Resolution" value={`${data.avgResolutionTime.toFixed(0)}h`} color="#FF6B35" />
          <StatCard icon="📈" label="Resolution Rate" value="78%" color="#00D97E" />
          <StatCard icon="⚡" label="Escalation Rate" value="32%" color="#FFB800" />
          <StatCard icon="🤖" label="AI Accuracy" value="91%" color="#7B61FF" />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="rounded-xl p-6" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
            <h2 className="font-semibold mb-4" style={{ color: '#E8EAF0' }}>📈 Monthly Trend</h2>
            <div style={{ height: '240px' }}>
              <Line data={trendChartData} options={{ ...CHART_OPTIONS, plugins: { ...CHART_OPTIONS.plugins, legend: { ...CHART_OPTIONS.plugins.legend, position: 'top' } } }} />
            </div>
          </div>
          <div className="rounded-xl p-6" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
            <h2 className="font-semibold mb-4" style={{ color: '#E8EAF0' }}>🍩 Status Distribution</h2>
            <div style={{ height: '240px' }} className="flex items-center justify-center">
              <Doughnut data={statusDoughnut} options={{ ...CHART_OPTIONS, scales: undefined, cutout: '70%' }} />
            </div>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="rounded-xl p-6" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
            <h2 className="font-semibold mb-4" style={{ color: '#E8EAF0' }}>🗂️ Issues by Category</h2>
            <div style={{ height: '240px' }}>
              <Bar data={categoryChartData} options={CHART_OPTIONS} />
            </div>
          </div>
          <div className="rounded-xl p-6" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
            <h2 className="font-semibold mb-4" style={{ color: '#E8EAF0' }}>🏛️ Department Performance</h2>
            <div style={{ height: '240px' }}>
              <Bar data={deptBarData} options={CHART_OPTIONS} />
            </div>
          </div>
        </div>

        {/* Department Leaderboard */}
        <div className="rounded-xl overflow-hidden mb-6" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
          <div className="p-5 border-b" style={{ borderColor: '#1E2A42' }}>
            <h2 className="font-semibold flex items-center gap-2" style={{ color: '#E8EAF0' }}>
              <Shield size={18} style={{ color: '#7B61FF' }} />
              Department Performance Leaderboard
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid #1E2A42' }}>
                  {['Rank', 'Department', 'Total Issues', 'Resolved', 'Resolution %', 'Avg Time', 'Negligence Score', 'Rating'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium" style={{ color: '#6B7A99' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...departments].sort((a, b) => b.resolutionRate - a.resolutionRate).map((dept, i) => (
                  <tr key={dept._id} className="border-b transition-all hover:bg-opacity-5" style={{ borderColor: '#1E2A4244' }}>
                    <td className="px-4 py-3 text-sm font-bold" style={{ color: i === 0 ? '#FFB800' : '#6B7A99' }}>
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium" style={{ color: '#E8EAF0' }}>{dept.name}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: '#6B7A99' }}>{dept.totalIssues}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: '#00D97E' }}>{dept.resolvedIssues}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: '#0F1629', minWidth: '60px' }}>
                          <div className="h-full rounded-full" style={{
                            width: `${dept.resolutionRate}%`,
                            background: dept.resolutionRate >= 70 ? '#00D97E' : dept.resolutionRate >= 50 ? '#FFB800' : '#FF3B5C'
                          }} />
                        </div>
                        <span className="text-xs font-medium" style={{ color: dept.resolutionRate >= 70 ? '#00D97E' : '#FFB800' }}>
                          {dept.resolutionRate}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm" style={{ color: '#6B7A99' }}>{dept.avgResolutionTime}h</td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-semibold" style={{ color: dept.negligenceScore >= 7 ? '#FF3B5C' : dept.negligenceScore >= 4 ? '#FFB800' : '#00D97E' }}>
                        {dept.negligenceScore >= 7 ? '⚠️' : ''} {dept.negligenceScore}/10
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold" style={{ color: '#FFB800' }}>
                      {'⭐'.repeat(Math.round(dept.performanceRating))} {dept.performanceRating}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Negligence Indicator */}
        <div className="rounded-xl p-6" style={{ background: '#141B2D', border: '1px solid rgba(255,59,92,0.2)' }}>
          <h2 className="font-semibold mb-4 flex items-center gap-2" style={{ color: '#E8EAF0' }}>
            <Zap size={18} style={{ color: '#FF3B5C' }} />
            🚨 Corruption / Negligence Radar
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {departments.filter(d => d.negligenceScore >= 5).map(dept => (
              <div key={dept._id} className="p-4 rounded-xl" style={{ background: 'rgba(255,59,92,0.05)', border: '1px solid rgba(255,59,92,0.2)' }}>
                <p className="font-semibold text-sm mb-1" style={{ color: '#E8EAF0' }}>{dept.name}</p>
                <p className="text-xs mb-2" style={{ color: '#6B7A99' }}>{dept.pendingIssues} unresolved issues</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: '#6B7A99' }}>Negligence</span>
                  <span className="font-mono font-bold" style={{ color: '#FF3B5C' }}>{dept.negligenceScore}/10</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden mt-1" style={{ background: '#0F1629' }}>
                  <div className="h-full rounded-full" style={{ width: `${dept.negligenceScore * 10}%`, background: '#FF3B5C' }} />
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs mt-4" style={{ color: '#6B7A99' }}>
            ⚠️ Departments with scores above 7/10 are flagged for audit. Data is updated in real-time.
          </p>
        </div>
      </div>
    </div>
  );
}
