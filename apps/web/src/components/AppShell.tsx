import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Globe,
  GraduationCap,
  Users,
  ClipboardCheck,
  FileCheck2,
  UserCog,
  Library,
  FileSpreadsheet,
  LogOut,
  Wifi,
  WifiOff,
  Search,
  Menu,
  X,
  Zap,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useOffline } from '../context/OfflineContext';
import { ServerWakingBanner } from './ServerWakingBanner';
import { MustChangePasswordModal } from './MustChangePasswordModal';
import { CommandPalette } from './CommandPalette';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const { dataSaver, toggleDataSaver } = useSettings();
  const { isOnline } = useOffline();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isSuperAdmin = user && (user.role === 'LIBRARIAN' || user.role === 'REGISTRAR');
  const isLibraryStaff = isSuperAdmin || user?.role === 'LIBRARY_STAFF';
  const isAcademicStaff = user && ['LIBRARIAN', 'REGISTRAR', 'HOD', 'LEVEL_COORDINATOR'].includes(user.role);

  // Public Container (Login / Register / Reset)
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <ServerWakingBanner />
        <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 text-slate-900 no-underline group">
              <div className="w-9 h-9 rounded-xl bg-emerald-900 text-white font-extrabold flex items-center justify-center text-xs shadow-sm tracking-wider group-hover:bg-emerald-800 transition-colors">
                FSS
              </div>
              <div>
                <div className="font-display font-bold text-base tracking-tight leading-tight text-slate-900">
                  FSS-IB Portal
                </div>
                <div className="text-[10px] text-emerald-700 uppercase tracking-wider font-semibold">
                  Federal School of Statistics, Ibadan
                </div>
              </div>
            </Link>

            <button
              onClick={toggleDataSaver}
              className={`text-xs px-3 py-1.5 rounded-full font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                dataSaver
                  ? 'bg-emerald-900 text-white border-emerald-900 shadow-xs'
                  : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
              }`}
              title={dataSaver ? 'Data-Saver Mode is ON' : 'Turn ON Data-Saver Mode'}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Data-Saver: {dataSaver ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 flex flex-col animate-fade-in-up">{children}</main>

        <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
          Federal School of Statistics, Ibadan (FSS-IB) · Institutional E-Learning & Digital Library
        </footer>
      </div>
    );
  }

  // Authenticated Navigation Items
  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard, active: location.pathname === '/' },
    { label: 'Library OPAC', path: '/library', icon: BookOpen, active: location.pathname.startsWith('/library') },
    { label: 'Open Resources & Labs', path: '/open-resources', icon: Globe, active: location.pathname.startsWith('/open-resources') },
    {
      label: 'Theses & Projects',
      path: '/repository',
      icon: GraduationCap,
      active: location.pathname.startsWith('/repository') && !location.search.includes('tab=REVIEW'),
    },
  ];

  const adminItems = [
    ...(isAcademicStaff
      ? [
          { label: 'Student Directory', path: '/admin/students', icon: Users, active: location.pathname.startsWith('/admin/students') },
          { label: 'Approval Queue', path: '/admin/approvals', icon: ClipboardCheck, active: location.pathname.startsWith('/admin/approvals') },
          { label: 'Thesis Review Queue', path: '/repository?tab=REVIEW', icon: FileCheck2, active: location.pathname.startsWith('/repository') && location.search.includes('tab=REVIEW') },
        ]
      : []),
    ...(isSuperAdmin
      ? [{ label: 'Manage Staff', path: '/admin/staff', icon: UserCog, active: location.pathname.startsWith('/admin/staff') }]
      : []),
    ...(isLibraryStaff
      ? [{ label: 'Bulk Import Books', path: '/admin/books/import', icon: Library, active: location.pathname.startsWith('/admin/books/import') }]
      : []),
    ...(isSuperAdmin
      ? [{ label: 'Student CSV Import', path: '/admin/import', icon: FileSpreadsheet, active: location.pathname.startsWith('/admin/import') }]
      : []),
  ];

  const getRoleLabel = () => {
    switch (user.role) {
      case 'LIBRARIAN':
        return 'Chief Librarian';
      case 'REGISTRAR':
        return 'Registrar';
      case 'LIBRARY_STAFF':
        return 'Library Staff';
      case 'HOD':
        return `HOD · ${user.department_code || 'Dept'}`;
      case 'LEVEL_COORDINATOR':
        return `Coordinator · L${user.level || 1}`;
      case 'LECTURER':
        return 'Faculty Lecturer';
      case 'STUDENT':
        return `${user.programme || 'ND'} ${user.level ? `Level ${user.level}` : 'Student'}`;
      default:
        return user.role;
    }
  };

  const getPageTitle = () => {
    if (location.pathname === '/') return 'Academic Dashboard';
    if (location.pathname.startsWith('/course/')) return 'Course Module & Labs';
    if (location.pathname.startsWith('/library')) return 'Physical Library OPAC';
    if (location.pathname.startsWith('/open-resources')) return 'Digital Offerings & Global Research';
    if (location.pathname.startsWith('/repository')) return 'Institutional Theses & Projects';
    if (location.pathname.startsWith('/admin/students')) return 'Student Directory';
    if (location.pathname.startsWith('/admin/approvals')) return 'Student Approval Queue';
    if (location.pathname.startsWith('/admin/staff')) return 'Staff Management';
    if (location.pathname.startsWith('/admin/books/import')) return 'Bulk Book Import';
    if (location.pathname.startsWith('/admin/import')) return 'Admissions CSV Import';
    return 'FSS-IB Portal';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col antialiased">
      <ServerWakingBanner />
      <MustChangePasswordModal />
      <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />

      {/* Mobile Topbar */}
      <header className="lg:hidden sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 h-14 flex items-center justify-between px-4">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
            aria-label="Open Navigation Drawer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link to="/" className="flex items-center gap-2 text-slate-900 no-underline">
            <div className="w-7 h-7 rounded-lg bg-emerald-900 text-white font-extrabold flex items-center justify-center text-[11px] shadow-xs">
              FSS
            </div>
            <span className="font-display font-bold text-sm tracking-tight">FSS-IB Portal</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPaletteOpen(true)}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
            aria-label="Quick Search"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            onClick={toggleDataSaver}
            className={`text-[11px] px-2.5 py-1.5 rounded-full font-semibold flex items-center gap-1 transition-all cursor-pointer border ${
              dataSaver
                ? 'bg-emerald-900 text-white border-emerald-900'
                : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}
            title="Toggle Data-Saver Mode"
          >
            <Zap className="w-3 h-3" />
            <span>{dataSaver ? 'Saver' : 'Std'}</span>
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-[#0F172A] text-white p-5 shadow-2xl animate-scale-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-extrabold flex items-center justify-center text-xs shadow">
                  FSS
                </div>
                <div>
                  <div className="font-display font-bold text-sm leading-tight text-white">FSS-IB Ibadan</div>
                  <div className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold">
                    E-Library & Portal
                  </div>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-1 scrollbar-thin">
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-3 py-1.5">
                Academic Menu
              </div>
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      item.active
                        ? 'bg-emerald-800/90 text-white font-semibold shadow-xs'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              {adminItems.length > 0 && (
                <>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-400/90 px-3 pt-5 pb-1.5 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Administration</span>
                  </div>
                  {adminItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          item.active
                            ? 'bg-emerald-800/90 text-white font-semibold shadow-xs'
                            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </>
              )}
            </div>

            <div className="pt-4 border-t border-slate-800">
              <div className="mb-3 px-1">
                <div className="font-semibold text-sm text-white truncate">{user.full_name}</div>
                <div className="text-xs text-emerald-400 font-medium truncate">{getRoleLabel()}</div>
                {user.matric_no && (
                  <div className="font-mono text-[11px] text-slate-400 mt-0.5">{user.matric_no}</div>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 bg-slate-800 hover:bg-rose-950/60 text-slate-300 hover:text-rose-300 border border-slate-700 hover:border-rose-800/50 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Desktop Layout */}
      <div className="flex-1 flex">
        {/* Desktop Fixed Left Sidebar */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0F172A] border-r border-slate-800/90 text-slate-200 z-30">
          {/* Crest */}
          <Link to="/" className="h-16 px-5 flex items-center gap-3 border-b border-slate-800/80 bg-[#0B1120] no-underline group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white font-black flex items-center justify-center text-xs shadow-md tracking-wider group-hover:scale-105 transition-transform">
              FSS
            </div>
            <div>
              <div className="font-display font-bold text-sm text-white tracking-tight leading-tight">
                FSS-IB E-Library
              </div>
              <div className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold">
                Federal School of Stats
              </div>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6 scrollbar-thin">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-3 mb-2">
                Academic Portal
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                        item.active
                          ? 'bg-emerald-600/20 text-emerald-300 font-semibold border border-emerald-500/30 shadow-2xs'
                          : 'text-slate-300 hover:bg-slate-800/70 hover:text-white border border-transparent'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${item.active ? 'text-emerald-400' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {adminItems.length > 0 && (
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-400/90 px-3 mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Institutional Ops</span>
                </div>
                <nav className="space-y-1">
                  {adminItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                          item.active
                            ? 'bg-emerald-600/20 text-emerald-300 font-semibold border border-emerald-500/30 shadow-2xs'
                            : 'text-slate-300 hover:bg-slate-800/70 hover:text-white border border-transparent'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${item.active ? 'text-emerald-400' : 'text-slate-400'}`} />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            )}
          </div>

          {/* User Profile Card at Bottom */}
          <div className="p-3 border-t border-slate-800/80 bg-[#0B1120]">
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800/90">
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="min-w-0">
                  <div className="font-semibold text-xs text-white truncate leading-snug">
                    {user.full_name}
                  </div>
                  <div className="text-[11px] text-emerald-400 font-medium truncate mt-0.5">
                    {getRoleLabel()}
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  title="Sign out of portal"
                  className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

              {user.matric_no && (
                <div className="font-mono text-[11px] text-slate-400 bg-slate-950/70 px-2 py-1 rounded-md border border-slate-800/80 truncate">
                  {user.matric_no}
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content Pane */}
        <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
          {/* Desktop Frosted-Glass Sticky Top Bar */}
          <header className="hidden lg:flex sticky top-0 z-20 h-16 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-8 items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <h2 className="font-display text-sm font-bold text-slate-800 truncate">
                {getPageTitle()}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              {/* Command Palette Quick Search Trigger */}
              <button
                onClick={() => setPaletteOpen(true)}
                className="flex items-center justify-between gap-8 px-3.5 py-2 bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/90 rounded-xl text-xs text-slate-500 transition-all cursor-pointer min-w-[240px]"
              >
                <span className="flex items-center gap-2">
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  <span>Quick search catalog...</span>
                </span>
                <kbd className="font-mono text-[10px] font-semibold px-1.5 py-0.5 bg-white border border-slate-200 rounded text-slate-500 shadow-2xs">
                  ⌘K
                </kbd>
              </button>

              {/* Connectivity Status Pill */}
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-semibold border ${
                  isOnline
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                <span>{isOnline ? 'Online' : 'Offline'}</span>
              </span>

              {/* Data-Saver Toggle */}
              <button
                onClick={toggleDataSaver}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                  dataSaver
                    ? 'bg-emerald-900 text-white border-emerald-900 shadow-2xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
                title={dataSaver ? 'Data-Saver Mode Active' : 'Enable Data-Saver Mode'}
              >
                <Zap className="w-3 h-3" />
                <span>{dataSaver ? 'Data-Saver ON' : 'Standard'}</span>
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in-up" key={location.pathname}>
            {children}
          </main>

          <footer className="border-t border-slate-200/80 bg-white/80 py-5 px-6 text-center text-xs text-slate-500">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
              <div>
                Federal School of Statistics, Ibadan (FSS-IB) · Academic E-Learning & Digital Library
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                PWA Active · Offline Cache Ready
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
