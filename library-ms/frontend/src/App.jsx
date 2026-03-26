import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider }         from './context/ToastContext';
import Sidebar  from './components/common/Sidebar';
import Topbar   from './components/common/Topbar';
import Login    from './pages/Login';
import Dashboard from './pages/Dashboard';
import Books    from './pages/Books';
import Members  from './pages/Members';
import Loans    from './pages/Loans';
import Overdue  from './pages/Overdue';
import Settings from './pages/Settings';
import { issuesAPI } from './utils/api';
import './styles/globals.css';

function ProtectedLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [overdueCount, setOverdueCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    issuesAPI.overdue()
      .then(r => setOverdueCount(r.data.length))
      .catch(() => {});
  }, [user, location.pathname]);

  if (loading) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh' }}><div className="spinner" /></div>;
  if (!user)   return <Navigate to="/login" state={{ from: location }} replace />;

  return (
    <div className="app-layout">
      <Sidebar overdueCount={overdueCount} />
      <div className="main-content">
        <Topbar pathname={location.pathname} />
        <Routes>
          <Route path="/"         element={<Dashboard />} />
          <Route path="/books"    element={<Books />} />
          <Route path="/members"  element={<Members />} />
          <Route path="/loans"    element={<Loans />} />
          <Route path="/overdue"  element={<Overdue />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*"         element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

function PublicRoute() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user)    return <Navigate to="/" replace />;
  return <Login />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<PublicRoute />} />
            <Route path="/*"     element={<ProtectedLayout />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
