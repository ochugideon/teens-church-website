import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Lock, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function ChangePassword() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (newPassword.length < 4) {
      setLocalError('Password must be at least 4 characters long');
      return;
    }

    if (newPassword !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/auth/change-password', { newPassword });
      
      // Update local storage user key
      const savedUserStr = localStorage.getItem('teens_church_user');
      if (savedUserStr) {
        const parsed = JSON.parse(savedUserStr);
        parsed.mustChangePassword = false;
        parsed.must_change_password = false;
        localStorage.setItem('teens_church_user', JSON.stringify(parsed));
      }

      setSuccess(true);
      setTimeout(() => {
        // Redirect to appropriate dashboard based on user role
        if (user?.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/portal');
        }
        // Force state reload by reloading or navigating
        window.location.reload();
      }, 2000);
    } catch (err: any) {
      setLocalError(err?.response?.data?.error || 'Failed to update password. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-brand-bg min-h-screen py-16 px-4 sm:px-6 lg:px-8 font-sans flex flex-col justify-center text-brand-text">
      <div className="max-w-md w-full mx-auto bg-brand-bg-card/25 border border-brand-border/60 p-8 rounded-3xl shadow-lg space-y-6">
        
        {/* HEADER */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white mx-auto shadow-lg shadow-primary/20">
            <Lock className="w-5 h-5 animate-pulse" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Activate Church Account
            </h2>
            <p className="text-xs text-brand-muted">
              Hello, <b className="text-white">{user?.fullName || user?.username}</b>. Set a private password to unlock your portal session.
            </p>
          </div>
        </div>

        {localError && (
          <div className="bg-red-950/20 text-red-400 border border-red-900/40 p-3 rounded-xl text-center text-xs font-semibold flex items-center justify-center space-x-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{localError}</span>
          </div>
        )}

        {success && (
          <div className="bg-emerald-950/20 text-emerald-400 border border-emerald-900/30 p-3 rounded-xl text-center text-xs font-semibold flex items-center justify-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Setting password and activating account...</span>
          </div>
        )}

        <form onSubmit={handlePasswordUpdate} className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="font-mono uppercase font-bold text-brand-muted text-[10px]">
              New Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 4 characters)"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-border/60 bg-slate-950 text-white outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-xs"
              />
              <KeyRound className="w-4 h-4 text-brand-muted absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-mono uppercase font-bold text-brand-muted text-[10px]">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-border/60 bg-slate-950 text-white outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-xs"
              />
              <KeyRound className="w-4 h-4 text-brand-muted absolute left-3.5 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || success}
            className="w-full py-3 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all flex justify-center items-center space-x-2 cursor-pointer border border-primary/10"
          >
            <span>{submitting ? 'Updating Password...' : 'Activate Workspace'}</span>
          </button>
          
        </form>

        <div className="border-t border-brand-border/40 pt-4 text-center select-none">
          <button
            type="button"
            onClick={() => logout()}
            className="text-xs text-brand-muted hover:text-red-400 font-bold decoration-dotted underline cursor-pointer"
          >
            Cancel & Sign Out
          </button>
        </div>

      </div>
    </div>
  );
}
