import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Flame, LogIn, UserPlus, Info, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Login() {
  const [loginType, setLoginType] = useState<'teen' | 'admin'>('teen');
  const [inputs, setInputs] = useState({ membershipId: '', username: '', password: '', fullName: '' });
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  
  const { login, error: authError, setError } = useAuth();
  const navigate = useNavigate();

  const handleResetDb = async () => {
    if (!window.confirm("⚠️ Are you sure you want to restore the sandbox database to factory defaults? This will revert all modified records (such as custom additions, registrations, and scores).")) {
      return;
    }
    setResetting(true);
    setError(null);
    try {
      await api.post('/auth/reset-db');
      setResetSuccess(true);
      setTimeout(() => {
        setResetSuccess(false);
      }, 4000);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Database reset failed.');
    } finally {
      setResetting(false);
    }
  };

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const mId = loginType === 'teen' ? inputs.membershipId.trim() : '';
    const success = await login(mId, inputs.username.trim(), inputs.password);
    setSubmitting(false);
    if (success) {
      // Fetch fresh state to redirect
      const savedUserStr = localStorage.getItem('teens_church_user');
      if (savedUserStr) {
        const loadedUser = JSON.parse(savedUserStr);
        const needsChange = loadedUser.mustChangePassword || loadedUser.must_change_password;
        
        if (needsChange) {
          navigate('/change-password');
        } else if (loadedUser.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/portal');
        }
      }
    }
  };

  return (
    <div className="bg-brand-bg min-h-screen py-16 px-4 sm:px-6 lg:px-8 font-sans flex flex-col justify-center text-brand-text">
      <div className="max-w-md w-full mx-auto bg-brand-bg-card/25 border border-brand-border/60 p-8 rounded-3xl shadow-lg space-y-6">
        
        {/* HEADER BRAND */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white mx-auto shadow-lg shadow-primary/20">
            <Flame className="w-6 h-6 animate-pulse fill-white" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              Ministry SignIn Portal
            </h2>
            <p className="text-xs text-brand-muted">
              Enter authorized credentials to gain workspace access
            </p>
          </div>
        </div>

        {/* TABS SELECTOR IN LOGIN */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-950 border border-brand-border/40 rounded-xl text-xs font-semibold">
          <button
            type="button"
            onClick={() => { setLoginType('teen'); setInputs({ ...inputs, membershipId: '' }); setError(null); }}
            className={`py-2 rounded-lg text-center transition-all cursor-pointer ${loginType === 'teen' ? 'bg-primary text-white shadow-xs border border-primary/20' : 'text-brand-muted hover:text-white'}`}
          >
            Teenager SignIn
          </button>
          <button
            type="button"
            onClick={() => { setLoginType('admin'); setInputs({ ...inputs, membershipId: '' }); setError(null); }}
            className={`py-2 rounded-lg text-center transition-all cursor-pointer ${loginType === 'admin' ? 'bg-primary text-white shadow-xs border border-primary/20' : 'text-brand-muted hover:text-white'}`}
          >
            Leader/Pastor
          </button>
        </div>

        {/* COMPREHENSIVE DEV CREDENTIALS INFO BAR */}
        <div className="bg-slate-900 border border-brand-border/60 p-4 rounded-xl text-[11px] text-slate-300 space-y-2 font-mono">
          <p className="font-bold text-slate-150 flex items-center space-x-1.5 leading-none">
            <Info className="w-4 h-4 text-primary shrink-0" />
            <span>SaaS Sandbox Credentials:</span>
          </p>
          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-brand-border/40 mt-2 text-left">
            <button
              type="button"
              onClick={() => { setLoginType('admin'); setInputs({ membershipId: '', username: 'admin', password: 'admin123', fullName: '' }); }}
              className="text-left bg-slate-950 border border-brand-border/60 p-2.5 rounded-xl hover:border-primary/50 hover:bg-slate-800 transition-all cursor-pointer group"
            >
              <div className="font-semibold text-accent flex items-center justify-between">
                <span>👤 Admin Access</span>
                <span className="text-[9px] bg-primary/20 text-accent font-mono border border-primary/30 px-1 py-0.5 rounded opacity-60 group-hover:opacity-100 uppercase transition-opacity">fill</span>
              </div>
              <div className="text-[10px] text-brand-muted font-mono mt-1 space-y-0.5">
                <p>User: <b className="text-white">admin</b></p>
                <p>Pass: <b className="text-white">admin123</b></p>
              </div>
            </button>
            
            <button
              type="button"
              onClick={() => { setLoginType('teen'); setInputs({ membershipId: 'TC001', username: 'samuel', password: 'teen123', fullName: '' }); }}
              className="text-left bg-slate-950 border border-brand-border/60 p-2.5 rounded-xl hover:border-secondary/50 hover:bg-slate-800 transition-all cursor-pointer group"
            >
              <div className="font-semibold text-secondary flex items-center justify-between">
                <span>👤 Teen Access</span>
                <span className="text-[9px] bg-secondary/10 text-secondary font-mono border border-secondary/20 px-1 py-0.5 rounded opacity-60 group-hover:opacity-100 uppercase transition-opacity">fill</span>
              </div>
              <div className="text-[10px] text-brand-muted font-mono mt-1 space-y-0.5">
                <p>ID: <b className="text-accent font-sans">TC001</b></p>
                <p>User: <b className="text-white">samuel</b></p>
                <p>Pass: <b className="text-white">teen123</b></p>
              </div>
            </button>
          </div>
          <p className="text-[10px] text-brand-muted font-sans italic pt-1 leading-normal border-t border-brand-border/40">
            *Membership is closed. Only teens registered by an administrator can access this workspace.
          </p>
          <div className="pt-2 border-t border-brand-border/40 flex justify-end">
            <button
              type="button"
              onClick={handleResetDb}
              disabled={resetting}
              className="text-[9px] text-brand-muted hover:text-red-400 font-bold uppercase tracking-wider flex items-center space-x-1 transition-colors cursor-pointer"
            >
              <span>🔄 {resetting ? 'Resetting DB...' : 'Reset DB to Seed Defaults'}</span>
            </button>
          </div>
        </div>

        {resetSuccess && (
          <div className="bg-emerald-950/20 text-emerald-400 border border-emerald-900/30 p-3 rounded-xl text-center text-xs font-semibold flex items-center justify-center space-x-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Database restored to factory seeds! Try logging in now.</span>
          </div>
        )}

        {authError && (
          <div className="bg-red-950/20 text-red-400 border border-red-900/40 p-3 rounded-xl text-center text-xs font-medium leading-relaxed">
            ⚠️ {authError}
          </div>
        )}

        <form onSubmit={handleAction} className="space-y-4 text-xs">
          
          {loginType === 'teen' && (
            <div className="space-y-1.5">
              <label className="font-mono uppercase font-bold text-brand-muted text-[10px]">
                Membership ID
              </label>
              <input
                type="text"
                required
                value={inputs.membershipId}
                onChange={(e) => setInputs({ ...inputs, membershipId: e.target.value.toUpperCase() })}
                placeholder="e.g. TC001"
                className="w-full px-4 py-2.5 rounded-xl border border-brand-border/60 bg-slate-950 text-white outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-xs"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="font-mono uppercase font-bold text-brand-muted text-[10px]">Username</label>
            <input
              type="text"
              required
              value={inputs.username}
              onChange={(e) => setInputs({ ...inputs, username: e.target.value })}
              placeholder={loginType === 'teen' ? "e.g. samuel" : "e.g. admin"}
              className="w-full px-4 py-2.5 rounded-xl border border-brand-border/60 bg-slate-950 text-white outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-mono uppercase font-bold text-brand-muted text-[10px]">Password</label>
            <input
              type="password"
              required
              value={inputs.password}
              onChange={(e) => setInputs({ ...inputs, password: e.target.value })}
              placeholder="••••••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-brand-border/60 bg-slate-950 text-white outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all flex justify-center items-center space-x-2 cursor-pointer border border-primary/10"
          >
            <LogIn className="w-4 h-4" />
            <span>
              {submitting 
                ? 'Verifying...' 
                : 'Confirm & Log In'
              }
            </span>
          </button>
        </form>

        {/* CLOSED MEMBERSHIP FOOTER MESSAGE */}
        <div className="border-t border-brand-border/40 pt-4 text-center text-xs font-semibold text-brand-muted select-none">
          <p className="flex items-center justify-center space-x-1">
            <Flame className="w-3.5 h-3.5 text-primary fill-primary/20 shrink-0 animate-pulse" />
            <span>Closed Membership. Only registered teens can log in.</span>
          </p>
        </div>

      </div>
    </div>
  );
}
