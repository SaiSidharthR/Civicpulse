import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { AlertTriangle, Eye, EyeOff, Loader } from 'lucide-react';

const DEMO_ACCOUNTS = [
  { role: 'citizen', label: 'Citizen', email: 'citizen1@demo.com', password: 'password123', color: '#00D4FF', desc: 'Report & track issues' },
  { role: 'officer', label: 'Officer', email: 'officer1@civic.gov', password: 'password123', color: '#7B61FF', desc: 'Manage & resolve' },
  { role: 'admin', label: 'Admin', email: 'admin@civicpulse.gov', password: 'password123', color: '#FF6B35', desc: 'Full system access' },
];

export default function LoginPage() {
  const { login, register, addToast } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'citizen' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form);
      }
      navigate('/dashboard');
    } catch (err) {
      // Demo mode: create mock user
      const demoAccount = DEMO_ACCOUNTS.find(d => d.email === form.email && d.password === form.password);
      if (demoAccount) {
        const mockUser = { id: 'demo', name: demoAccount.label + ' User', email: form.email, role: demoAccount.role, points: 340, badges: ['civic_champion'] };
        localStorage.setItem('demoUser', JSON.stringify(mockUser));
        localStorage.setItem('token', 'demo-token');
        window.location.href = '/dashboard';
        return;
      }
      setError(err.response?.data?.message || 'Connection error — using demo mode');
      // Auto demo login for presentation
      addToast('Demo mode: Using mock data', 'info');
      const mockUser = { id: 'demo', name: 'Demo User', email: form.email, role: 'citizen', points: 100, badges: [] };
      localStorage.setItem('demoUser', JSON.stringify(mockUser));
      localStorage.setItem('token', 'demo-token');
      setTimeout(() => { window.location.href = '/dashboard'; }, 1000);
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (account) => {
    setForm({ ...form, email: account.email, password: account.password });
    setLoading(true);
    try {
      await login(account.email, account.password);
      navigate('/dashboard');
    } catch {
      const mockUser = { id: 'demo', name: account.label + ' User', email: account.email, role: account.role, points: 340, badges: ['civic_champion'] };
      localStorage.setItem('demoUser', JSON.stringify(mockUser));
      localStorage.setItem('token', 'demo-token');
      addToast('Demo mode active — showing mock data', 'info');
      setTimeout(() => { window.location.href = '/dashboard'; }, 500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#0A0E1A' }}>
      <div className="absolute inset-0 grid-bg opacity-20" />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#00D4FF,#7B61FF)' }}>
              <AlertTriangle size={20} className="text-white" />
            </div>
            <span className="font-heading font-bold text-2xl" style={{ color: '#E8EAF0' }}>
              Civic<span style={{ color: '#00D4FF' }}>Pulse</span>
            </span>
          </div>
          <p style={{ color: '#6B7A99' }}>Smart civic issue reporting platform</p>
        </div>

        {/* Demo accounts */}
        <div className="rounded-xl p-4 mb-6" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
          <p className="text-xs font-medium mb-3" style={{ color: '#6B7A99' }}>⚡ QUICK DEMO LOGIN</p>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.role}
                onClick={() => quickLogin(acc)}
                className="rounded-lg p-3 text-center transition-all hover:scale-105"
                style={{ background: '#0F1629', border: `1px solid ${acc.color}33` }}
              >
                <span className="text-xs font-semibold block" style={{ color: acc.color }}>{acc.label}</span>
                <span className="text-xs block mt-0.5" style={{ color: '#6B7A99' }}>{acc.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="rounded-xl p-6" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
          {/* Tabs */}
          <div className="flex rounded-lg p-1 mb-6" style={{ background: '#0F1629' }}>
            {['login', 'register'].map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className="flex-1 py-2 rounded-md text-sm font-medium transition-all capitalize"
                style={{
                  background: mode === m ? '#141B2D' : 'transparent',
                  color: mode === m ? '#E8EAF0' : '#6B7A99',
                  border: mode === m ? '1px solid #1E2A42' : 'none'
                }}
              >
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg text-sm" style={{ background: 'rgba(255,59,92,0.1)', border: '1px solid rgba(255,59,92,0.3)', color: '#FF3B5C' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-sm mb-1.5" style={{ color: '#6B7A99' }}>Full Name</label>
                <input
                  className="civic-input"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
            )}
            <div>
              <label className="block text-sm mb-1.5" style={{ color: '#6B7A99' }}>Email Address</label>
              <input
                className="civic-input"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm mb-1.5" style={{ color: '#6B7A99' }}>Password</label>
              <div className="relative">
                <input
                  className="civic-input pr-10"
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#6B7A99' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-sm mb-1.5" style={{ color: '#6B7A99' }}>Role</label>
                <select
                  className="civic-input"
                  value={form.role}
                  onChange={e => setForm({ ...form, role: e.target.value })}
                >
                  <option value="citizen">Citizen</option>
                  <option value="officer">Officer</option>
                </select>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
              {loading ? <Loader size={18} className="animate-spin" /> : null}
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
