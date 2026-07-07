import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import ToastContainer from './components/ToastContainer';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import CitizenDashboard from './pages/CitizenDashboard';
import MapView from './pages/MapView';
import ReportIssue from './pages/ReportIssue';
import IssueDetail from './pages/IssueDetail';
import AdminPanel from './pages/AdminPanel';
import OfficerDashboard from './pages/OfficerDashboard';
import Analytics from './pages/Analytics';

function ProtectedRoute({ children, roles }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  const { user } = useApp();
  return (
    <div className="min-h-screen" style={{ background: '#0A0E1A' }}>
      <Navbar />
      <ToastContainer />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
        <Route path="/map" element={<MapView />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            {user?.role === 'admin' || user?.role === 'super_admin' ? <AdminPanel /> :
             user?.role === 'officer' ? <OfficerDashboard /> :
             <CitizenDashboard />}
          </ProtectedRoute>
        } />
        <Route path="/report" element={<ProtectedRoute><ReportIssue /></ProtectedRoute>} />
        <Route path="/issue/:id" element={<IssueDetail />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/admin" element={<ProtectedRoute roles={['admin','super_admin']}><AdminPanel /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
