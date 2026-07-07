import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { MapPin, Bell, User, LogOut, Menu, X, AlertTriangle, BarChart2, Plus, Home, Shield } from 'lucide-react';

export default function Navbar() {
  const { user, logout, notifications } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const nav = [
    { path: '/map', label: 'Live Map', icon: MapPin },
    { path: '/analytics', label: 'Analytics', icon: BarChart2 },
    ...(user ? [
      { path: '/dashboard', label: 'Dashboard', icon: Home },
      { path: '/report', label: 'Report Issue', icon: Plus, highlight: true },
    ] : []),
    ...(user?.role === 'admin' || user?.role === 'super_admin' ? [
      { path: '/admin', label: 'Admin', icon: Shield }
    ] : [])
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 glass border-b" style={{ borderColor: '#1E2A42' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="relative w-8 h-8">
              <div className="absolute inset-0 rounded-lg" style={{ background: 'linear-gradient(135deg, #00D4FF, #7B61FF)' }} />
              <div className="absolute inset-0 flex items-center justify-center">
                <AlertTriangle size={16} className="text-white" strokeWidth={2.5} />
              </div>
            </div>
            <span className="font-heading font-800 text-xl" style={{ color: '#E8EAF0' }}>
              Civic<span style={{ color: '#00D4FF' }}>Pulse</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {nav.map(({ path, label, icon: Icon, highlight }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive(path)
                    ? 'text-white'
                    : 'hover:text-white'
                } ${highlight ? 'btn-primary ml-2' : ''}`}
                style={!highlight ? {
                  background: isActive(path) ? 'rgba(0,212,255,0.1)' : 'transparent',
                  color: isActive(path) ? '#00D4FF' : '#6B7A99'
                } : {}}
              >
                <Icon size={16} />
                {label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                {/* Notifications */}
                <button className="relative p-2 rounded-lg transition-all hover:bg-opacity-10" style={{ color: '#6B7A99' }}>
                  <Bell size={18} />
                  {notifications.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-xs flex items-center justify-center text-white" style={{ background: '#FF3B5C', fontSize: '10px' }}>
                      {notifications.length}
                    </span>
                  )}
                </button>

                {/* Profile */}
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all"
                    style={{ background: '#141B2D', border: '1px solid #1E2A42' }}
                  >
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: 'linear-gradient(135deg,#00D4FF,#7B61FF)', color: '#fff' }}>
                      {user.name?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-sm font-medium hidden sm:block" style={{ color: '#E8EAF0' }}>{user.name?.split(' ')[0]}</span>
                    <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: '#1E2A42', color: '#6B7A99' }}>{user.role}</span>
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-48 rounded-xl py-2 shadow-2xl" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
                      <div className="px-4 py-2 border-b" style={{ borderColor: '#1E2A42' }}>
                        <p className="text-sm font-semibold" style={{ color: '#E8EAF0' }}>{user.name}</p>
                        <p className="text-xs" style={{ color: '#6B7A99' }}>{user.email}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-xs font-mono" style={{ color: '#00D4FF' }}>⭐ {user.points || 0} pts</span>
                        </div>
                      </div>
                      <button
                        onClick={() => { logout(); setProfileOpen(false); navigate('/'); }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm transition-all hover:bg-opacity-10"
                        style={{ color: '#FF3B5C' }}
                      >
                        <LogOut size={14} />
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link to="/login" className="btn-primary text-sm">
                Sign In
              </Link>
            )}

            {/* Mobile menu */}
            <button className="md:hidden p-2" style={{ color: '#6B7A99' }} onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {menuOpen && (
          <div className="md:hidden py-3 border-t" style={{ borderColor: '#1E2A42' }}>
            {nav.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium"
                style={{ color: isActive(path) ? '#00D4FF' : '#6B7A99' }}
              >
                <Icon size={16} />
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
