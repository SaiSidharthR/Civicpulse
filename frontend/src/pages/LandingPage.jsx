import { Link } from 'react-router-dom';
import { AlertTriangle, MapPin, Zap, Shield, BarChart2, Users, ChevronRight, ArrowRight } from 'lucide-react';

const FEATURES = [
  { icon: '🤖', title: 'AI-Powered Detection', desc: 'Auto-classify issues, detect severity, and flag duplicates using computer vision.' },
  { icon: '⚡', title: 'Auto-Escalation Engine', desc: '24h → 72h → 7d escalation ladder to Ward, Zone, City, and State authorities.' },
  { icon: '🗺️', title: 'Live Issue Map', desc: 'Real-time interactive map with color-coded severity clusters across your city.' },
  { icon: '📊', title: 'Transparency Dashboard', desc: 'Department performance, negligence scores, and resolution time analytics.' },
  { icon: '🏆', title: 'Gamification', desc: 'Citizens earn points, badges & climb leaderboards for reporting valid issues.' },
  { icon: '📄', title: 'RTI Auto Generator', desc: 'One-click RTI complaint generation if issues remain unresolved beyond threshold.' },
  { icon: '🔍', title: 'Fake Report Detection', desc: 'AI validates location + image authenticity to filter spam and false reports.' },
  { icon: '📈', title: 'Predictive Analytics', desc: 'Identify high-risk zones and predict future hotspots from historical data.' },
];

const STATS = [
  { value: '12,400+', label: 'Issues Reported' },
  { value: '78%', label: 'Resolution Rate' },
  { value: '54h', label: 'Avg Resolution Time' },
  { value: '32', label: 'Cities Covered' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen" style={{ background: '#0A0E1A' }}>
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Background grid */}
        <div className="absolute inset-0 grid-bg opacity-30" />
        {/* Gradient blobs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full blur-[120px] opacity-10"
          style={{ background: '#00D4FF' }} />
        <div className="absolute top-40 right-1/4 w-80 h-80 rounded-full blur-[100px] opacity-10"
          style={{ background: '#7B61FF' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 text-sm font-medium"
            style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)', color: '#00D4FF' }}>
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#00D97E' }} />
            Live · Real-time civic monitoring active
          </div>

          <h1 className="font-heading font-800 text-5xl sm:text-6xl lg:text-7xl mb-6 leading-tight">
            <span style={{ color: '#E8EAF0' }}>Your City.</span><br />
            <span style={{ background: 'linear-gradient(135deg,#00D4FF,#7B61FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Your Voice.
            </span><br />
            <span style={{ color: '#E8EAF0' }}>Real Action.</span>
          </h1>

          <p className="text-lg sm:text-xl max-w-2xl mx-auto mb-10" style={{ color: '#6B7A99' }}>
            AI-powered civic issue reporting with automatic escalation to higher authorities.
            Report potholes, garbage, water leaks, and more — with full transparency.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link to="/report" className="btn-primary flex items-center gap-2 text-base px-8 py-3">
              <AlertTriangle size={18} />
              Report an Issue
              <ArrowRight size={16} />
            </Link>
            <Link to="/map"
              className="flex items-center gap-2 text-base px-8 py-3 rounded-xl font-semibold transition-all"
              style={{ background: '#141B2D', border: '1px solid #1E2A42', color: '#E8EAF0' }}>
              <MapPin size={18} />
              View Live Map
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {STATS.map((stat) => (
              <div key={stat.label} className="rounded-xl p-4" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
                <p className="text-2xl font-heading font-bold mb-1" style={{ color: '#00D4FF' }}>{stat.value}</p>
                <p className="text-xs" style={{ color: '#6B7A99' }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 border-t" style={{ borderColor: '#1E2A42' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold mb-3" style={{ color: '#E8EAF0' }}>How CivicPulse Works</h2>
            <p style={{ color: '#6B7A99' }}>From report to resolution — fully automated</p>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-4 max-w-4xl mx-auto">
            {[
              { step: '01', title: 'Citizen Reports', desc: 'Upload photo + location. AI auto-classifies.', icon: '📱' },
              { step: '02', title: 'AI Analysis', desc: 'Severity, priority & fake detection in seconds.', icon: '🤖' },
              { step: '03', title: 'Auto-Assigned', desc: 'Routed to responsible department instantly.', icon: '🏛️' },
              { step: '04', title: 'Auto-Escalation', desc: '24h/72h/7d thresholds trigger escalations.', icon: '⚡' },
              { step: '05', title: 'Resolved', desc: 'Officer uploads proof. AI verifies. Points awarded.', icon: '✅' },
            ].map((item, i) => (
              <div key={item.step} className="flex flex-col items-center text-center relative">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl mb-3"
                  style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
                  {item.icon}
                </div>
                <span className="text-xs font-mono mb-1" style={{ color: '#00D4FF' }}>{item.step}</span>
                <h3 className="font-semibold text-sm mb-1" style={{ color: '#E8EAF0' }}>{item.title}</h3>
                <p className="text-xs max-w-[120px]" style={{ color: '#6B7A99' }}>{item.desc}</p>
                {i < 4 && <ChevronRight size={20} className="absolute -right-4 top-6 hidden md:block" style={{ color: '#1E2A42' }} />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 border-t" style={{ borderColor: '#1E2A42' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold mb-3" style={{ color: '#E8EAF0' }}>
              Built for Smart Cities
            </h2>
            <p style={{ color: '#6B7A99' }}>20+ features for citizens, officers, and administrators</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((feat) => (
              <div key={feat.title}
                className="rounded-xl p-5 transition-all hover:scale-105"
                style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
                <div className="text-3xl mb-3">{feat.icon}</div>
                <h3 className="font-semibold mb-2 text-sm" style={{ color: '#E8EAF0' }}>{feat.title}</h3>
                <p className="text-xs leading-relaxed" style={{ color: '#6B7A99' }}>{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Escalation Timeline Visual */}
      <section className="py-20 border-t" style={{ borderColor: '#1E2A42', background: '#0F1629' }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-heading text-3xl font-bold mb-3" style={{ color: '#E8EAF0' }}>
            Auto-Escalation Engine
          </h2>
          <p className="mb-10" style={{ color: '#6B7A99' }}>No human bias. Fully automated. Accountable.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
            {[
              { time: '0h', label: 'Reported', color: '#00D4FF', level: 'Ward Officer' },
              { time: '24h', label: 'Escalated', color: '#FFB800', level: 'Zone Officer' },
              { time: '72h', label: 'City Level', color: '#FF6B35', level: 'Commissioner' },
              { time: '7d', label: '🔴 Critical', color: '#FF3B5C', level: 'State Authority' },
            ].map((item, i) => (
              <div key={item.time} className="flex items-center gap-2">
                <div className="rounded-xl p-4 w-32 text-center"
                  style={{ background: `rgba(${item.color === '#FF3B5C' ? '255,59,92' : item.color === '#FF6B35' ? '255,107,53' : item.color === '#FFB800' ? '255,184,0' : '0,212,255'},0.1)`, border: `1px solid ${item.color}33` }}>
                  <p className="font-mono font-bold text-lg" style={{ color: item.color }}>{item.time}</p>
                  <p className="text-xs font-semibold mt-1" style={{ color: item.color }}>{item.label}</p>
                  <p className="text-xs mt-1" style={{ color: '#6B7A99' }}>{item.level}</p>
                </div>
                {i < 3 && <div className="hidden sm:block w-8 h-0.5" style={{ background: 'linear-gradient(90deg,#1E2A42,#6B7A99)' }} />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t" style={{ borderColor: '#1E2A42' }}>
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="font-heading text-3xl font-bold mb-4" style={{ color: '#E8EAF0' }}>
            Make your city better today
          </h2>
          <p className="mb-8" style={{ color: '#6B7A99' }}>
            Join thousands of citizens holding authorities accountable through technology.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/login" className="btn-primary flex items-center justify-center gap-2 px-8 py-3 text-base">
              Get Started Free
              <ArrowRight size={16} />
            </Link>
            <Link to="/analytics"
              className="flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-semibold"
              style={{ background: '#141B2D', border: '1px solid #1E2A42', color: '#E8EAF0' }}>
              <BarChart2 size={16} />
              View Analytics
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t" style={{ borderColor: '#1E2A42' }}>
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-heading font-bold" style={{ color: '#E8EAF0' }}>Civic<span style={{ color: '#00D4FF' }}>Pulse</span></span>
            <span className="text-xs" style={{ color: '#6B7A99' }}>— Smart City Infrastructure</span>
          </div>
          <p className="text-xs" style={{ color: '#6B7A99' }}>Built for Hackathon 2025 · Making governance transparent</p>
        </div>
      </footer>
    </div>
  );
}
