export default function StatCard({ icon, label, value, sub, color = '#00D4FF', trend }) {
  return (
    <div className="rounded-xl p-5 relative overflow-hidden" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-5 -mr-8 -mt-8"
        style={{ background: color }} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm mb-1" style={{ color: '#6B7A99' }}>{label}</p>
          <p className="text-3xl font-heading font-bold" style={{ color }}>{value}</p>
          {sub && <p className="text-xs mt-1" style={{ color: '#6B7A99' }}>{sub}</p>}
        </div>
        <div className="text-2xl">{icon}</div>
      </div>
      {trend !== undefined && (
        <div className={`mt-2 text-xs font-medium ${trend >= 0 ? 'text-green-400' : 'text-red-400'}`}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}% vs last month
        </div>
      )}
    </div>
  );
}
