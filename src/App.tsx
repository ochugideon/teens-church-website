import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Header from './components/Header';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import Events from './pages/Events';
import Gallery from './pages/Gallery';
import Resources from './pages/Resources';
import Contact from './pages/Contact';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import TeenPortal from './pages/TeenPortal';
import ChangePassword from './pages/ChangePassword';

// Layout for Public-Facing Website WITH Header and Footer
function PublicLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-brand-bg text-brand-text">
      <Header />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

// Protected Route Guard (For any logged-in user)
function LoggedInGuard() {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center font-mono text-xs text-brand-muted">
        Authenticating session context...
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const needsChange = user?.mustChangePassword || user?.must_change_password;
  if (needsChange) {
    return <Navigate to="/change-password" replace />;
  }

  return <Outlet />;
}

// Admin Route Guard (Requires Admin privileges specifically)
function AdminGuard() {
  const { isAuthenticated, isAdmin, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center font-mono text-xs text-brand-muted">
        Authenticating session context...
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const needsChange = user?.mustChangePassword || user?.must_change_password;
  if (needsChange) {
    return <Navigate to="/change-password" replace />;
  }

  return isAdmin ? <Outlet /> : <Navigate to="/portal" replace />;
}

// Guard specifically for the Password Change Flow
function PasswordChangeGuard() {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center font-mono text-xs text-brand-muted">
        Authenticating session context...
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const needsChange = user?.mustChangePassword || user?.must_change_password;
  if (!needsChange) {
    return <Navigate to={user?.role === 'admin' ? '/admin' : '/portal'} replace />;
  }

  return <Outlet />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            
            {/* Public Web Layout */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/events" element={<Events />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/resources" element={<Resources />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
            </Route>

            {/* Password Change Flow */}
            <Route element={<PasswordChangeGuard />}>
              <Route path="/change-password" element={<ChangePassword />} />
            </Route>

            {/* Secure Teen Portal Layout */}
            <Route element={<LoggedInGuard />}>
              <Route path="/portal" element={<TeenPortal />} />
            </Route>

            {/* Secure Admin Dashboard Layout */}
            <Route element={<AdminGuard />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>

            {/* Catch-all fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />

          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
