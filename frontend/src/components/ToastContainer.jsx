import { useApp } from '../context/AppContext';
import { CheckCircle, AlertCircle, Info, X, AlertTriangle } from 'lucide-react';

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info
};

const colors = {
  success: { bg: 'rgba(0,217,126,0.1)', border: 'rgba(0,217,126,0.3)', icon: '#00D97E' },
  error: { bg: 'rgba(255,59,92,0.1)', border: 'rgba(255,59,92,0.3)', icon: '#FF3B5C' },
  warning: { bg: 'rgba(255,184,0,0.1)', border: 'rgba(255,184,0,0.3)', icon: '#FFB800' },
  info: { bg: 'rgba(0,212,255,0.1)', border: 'rgba(0,212,255,0.3)', icon: '#00D4FF' }
};

export default function ToastContainer() {
  const { toasts, removeToast } = useApp();

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2">
      {toasts.map((toast) => {
        const Icon = icons[toast.type] || Info;
        const color = colors[toast.type] || colors.info;
        return (
          <div
            key={toast.id}
            className="toast flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl max-w-sm"
            style={{ background: color.bg, border: `1px solid ${color.border}`, backdropFilter: 'blur(20px)' }}
          >
            <Icon size={18} style={{ color: color.icon, flexShrink: 0 }} />
            <span className="text-sm flex-1" style={{ color: '#E8EAF0' }}>{toast.message}</span>
            <button onClick={() => removeToast(toast.id)} style={{ color: '#6B7A99' }}>
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
