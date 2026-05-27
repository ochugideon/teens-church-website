import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Flame, ShieldAlert, User, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Events', path: '/events' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Resources', path: '/resources' },
    { name: 'Contact', path: '/contact' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full bg-brand-bg/90 backdrop-blur-md border-b border-brand-border/60 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 text-brand-text font-sans font-bold hover:opacity-95 transition-opacity">
            <div className="p-1.5 bg-primary rounded-lg text-white shadow-lg shadow-primary/20">
              <Flame className="w-5 h-5 fill-white animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="text-base tracking-tight leading-none">ChrisTeens</span>
              <span className="text-[10px] font-mono text-accent uppercase font-semibold leading-none mt-0.5">Teens Church</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-1 items-center">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive(link.path)
                    ? 'text-primary bg-primary/10'
                    : 'text-brand-muted hover:text-brand-text hover:bg-brand-bg-card/50'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Desktop Auth Controls */}
          <div className="hidden md:flex items-center space-x-3">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme mode"
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              className="p-2 border border-brand-border text-brand-muted hover:text-brand-text hover:bg-brand-bg-card/50 rounded-lg transition-all cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-accent" />}
            </button>

            {isAuthenticated ? (
              <div className="flex items-center space-x-2">
                <Link
                  to={user?.role === 'admin' ? '/admin' : '/portal'}
                  className="flex items-center space-x-1 px-4 py-2 bg-brand-bg-card hover:bg-brand-bg-card/85 text-brand-text rounded-lg text-sm font-semibold transition-all border border-brand-border"
                >
                  {user?.role === 'admin' ? (
                    <>
                      <ShieldAlert className="w-4 h-4 text-accent" />
                      <span>Admin Hub</span>
                    </>
                  ) : (
                    <>
                      <User className="w-4 h-4 text-secondary" />
                      <span>Youth Portal</span>
                    </>
                  )}
                </Link>
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="p-2 border border-brand-border text-brand-muted hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-5 py-2 text-sm font-semibold text-primary hover:bg-primary/10 border border-primary/30 rounded-lg transition-all"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-brand-muted hover:text-brand-text rounded-md focus:outline-none"
              aria-label="Toggle Menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {isOpen && (
        <div className="md:hidden bg-brand-bg border-b border-brand-border">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  isActive(link.path)
                    ? 'text-primary bg-primary/10 font-semibold'
                    : 'text-brand-muted hover:text-brand-text hover:bg-brand-bg-card/30'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <div className="border-t border-brand-border my-2 pt-2 px-3">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-mono text-brand-muted uppercase">Display Mode</span>
                <button
                  onClick={toggleTheme}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-brand-bg-card border border-brand-border text-brand-text rounded-lg text-xs font-semibold cursor-pointer"
                >
                  {theme === 'light' ? (
                    <>
                      <Moon className="w-3.5 h-3.5" />
                      <span>Light Active</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-3.5 h-3.5 text-accent" />
                      <span>Dark Active</span>
                    </>
                  )}
                </button>
              </div>

              {isAuthenticated ? (
                <div className="space-y-2">
                  <div className="text-xs text-brand-muted font-mono">LOGGED IN AS: {user?.fullName}</div>
                  <Link
                    to={user?.role === 'admin' ? '/admin' : '/portal'}
                    onClick={() => setIsOpen(false)}
                    className="flex justify-center items-center space-x-2 w-full px-4 py-2.5 bg-slate-850 hover:bg-slate-800 text-brand-text rounded-lg text-sm font-semibold border border-brand-border"
                  >
                    {user?.role === 'admin' ? <ShieldAlert className="w-4 h-4 text-accent" /> : <User className="w-4 h-4 text-secondary" />}
                    <span>{user?.role === 'admin' ? 'Admin Hub' : 'My Portal'}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex justify-center items-center space-x-2 w-full px-4 py-2 bg-red-950/20 hover:bg-red-950/40 text-red-400 hover:text-red-350 opacity-95 rounded-lg text-sm border border-red-900/30 font-semibold"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="block text-center w-full px-4 py-2.5 bg-primary text-white hover:bg-primary-hover rounded-lg text-sm font-semibold shadow-xs"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
