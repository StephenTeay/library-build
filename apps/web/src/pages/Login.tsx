import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Globe, FileCode2, GraduationCap, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(identifier, password, rememberMe);
      navigate('/');
    } catch (err: any) {
      if (err.status === 429) {
        setError('Too many failed attempts or account temporarily locked. Please wait 15 minutes or reset your password.');
      } else {
        setError(err.message || 'Invalid matric number/email or password.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10 bg-gradient-to-br from-slate-50 via-slate-50 to-emerald-50/40">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden animate-fade-in-up">
        {/* Left Institutional Showcase Panel */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.6) 1px, transparent 0)',
              backgroundSize: '24px 24px',
            }}
          />

          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-emerald-200 text-[11px] font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              <span>Federal School of Statistics, Ibadan</span>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-3xl font-extrabold tracking-tight leading-tight">
                Your Academic Research &amp; Computational Library
              </h2>
              <p className="text-sm text-emerald-100/85 leading-relaxed">
                Access verified course modules, executable Jupyter notebooks, OpenML datasets, arXiv scientific preprints, and physical library holdings in one unified portal.
              </p>
            </div>

            <div className="space-y-3.5 pt-4">
              {[
                { icon: FileCode2, title: 'Native Jupyter & Code Labs', desc: 'Inspect Python, R & Colab notebooks directly in browser' },
                { icon: Globe, title: 'Federated Open Research', desc: 'arXiv preprints, Open Library & live academic search' },
                { icon: GraduationCap, title: 'Theses & HND Repository', desc: 'Browse approved student projects & submit work' },
                { icon: BookOpen, title: 'Physical Library OPAC', desc: 'Real-time shelf availability & borrowing records' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4 text-emerald-300" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{item.title}</div>
                      <div className="text-[11px] text-emerald-200/80">{item.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 pt-6 border-t border-white/10 text-[11px] text-emerald-200/70 font-mono">
            PWA Offline-Ready · Data-Saver Optimized
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center space-y-6">
          <div className="space-y-2 text-center lg:text-left">
            <div className="lg:hidden w-12 h-12 bg-emerald-900 text-white rounded-2xl inline-flex items-center justify-center font-extrabold text-sm tracking-wider shadow-sm mb-1">
              FSS
            </div>
            <h1 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">
              Sign In to Portal
            </h1>
            <p className="text-xs text-slate-500">
              Enter your matriculation number or institutional email to continue.
            </p>
          </div>

          {error && (
            <div role="alert" className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-800 animate-scale-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Matriculation Number or Institutional Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. FSS/CS/ND/24/001 or staff@fss.ng"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-800 focus:bg-white transition-all min-h-[44px]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs font-semibold text-emerald-800 hover:text-emerald-700 transition-colors">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-800 focus:bg-white transition-all min-h-[44px]"
                />
              </div>
            </div>

            <div className="flex items-center">
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer min-h-[32px]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-900 focus:ring-emerald-800 cursor-pointer"
                />
                <span>Remember this browser for 30 days</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-emerald-900 hover:bg-emerald-950 text-white rounded-xl font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer min-h-[46px] disabled:opacity-50 flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In to Portal'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="text-center text-xs text-slate-500 pt-3 border-t border-slate-100">
            New student without an account?{' '}
            <Link to="/register" className="font-bold text-emerald-900 hover:text-emerald-700 underline">
              Register here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
