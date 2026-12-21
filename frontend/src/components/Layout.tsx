import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Calculator,
  CalendarRange,
  Crown,
  Dumbbell,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  Play,
  ShieldCheck,
  User as UserIcon,
  Utensils,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { resolveImageUrl } from '../lib/api';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/train', label: 'Entrenar (Gym)', icon: Play },
  { to: '/workouts', label: 'Rutinas', icon: Dumbbell },
  { to: '/meals', label: 'Diario de Comidas', icon: Utensils },
  { to: '/meal-plan', label: 'Plan Semanal', icon: CalendarRange },
  { to: '/recipes', label: 'Recetario', icon: BookOpen },
  { to: '/calculator', label: 'Calculadora IMC', icon: Calculator },
  { to: '/profile', label: 'Mi Perfil', icon: UserIcon },
  { to: '/premium', label: 'FitCal Pro', icon: Crown },
];

const mobileBottomTabs = [
  { to: '/dashboard', label: 'Inicio', icon: LayoutDashboard },
  { to: '/workouts', label: 'Rutinas', icon: Dumbbell },
  { to: '/train', label: 'Entrenar', icon: Play, primary: true },
  { to: '/meals', label: 'Comidas', icon: Utensils },
  { to: '/profile', label: 'Perfil', icon: UserIcon },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-68 lg:fixed lg:inset-y-0 bg-zinc-950/90 border-r border-zinc-800/80 px-4 py-6">
        <Link to="/dashboard" className="flex items-center gap-3 px-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Flame className="w-5 h-5 text-zinc-950 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-white">FitCal</span>
            <span className="block text-[11px] font-medium uppercase tracking-wider text-emerald-400">
              Nutrition & Training
            </span>
          </div>
        </Link>

        <nav className="flex-1 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/90 border border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
              {to === '/train' && (
                <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                  LIVE
                </span>
              )}
              {to === '/premium' && user?.isPremium && (
                <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  PRO
                </span>
              )}
            </NavLink>
          ))}

          {user?.role === 'ADMIN' && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mt-3 ${
                  isActive
                    ? 'bg-violet-500/15 text-violet-300 border border-violet-500/25'
                    : 'text-violet-400 hover:bg-violet-500/10 border border-transparent'
                }`
              }
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Panel Admin</span>
            </NavLink>
          )}
        </nav>

        <div className="pt-4 mt-4 border-t border-zinc-800/80">
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
            {user?.avatarUrl ? (
              <img
                src={resolveImageUrl(user.avatarUrl)}
                alt={user.firstName}
                className="w-9 h-9 rounded-full object-cover border border-zinc-700"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-sm">
                {user?.firstName?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-zinc-100 truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-zinc-400 truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Cerrar sesión"
              className="p-2 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Topbar */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 h-14 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800/80 flex items-center justify-between px-4">
        <Link to="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center">
            <Activity className="w-4 h-4 text-zinc-950 stroke-[2.5]" />
          </div>
          <span className="font-extrabold text-white tracking-tight">FitCal</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Abrir menú"
          className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 active:scale-95 transition"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer (full menu) */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" onClick={() => setMobileOpen(false)}>
          <div
            className="w-72 h-full bg-zinc-950 border-r border-zinc-800 pt-6 px-4 pb-8 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-2 mb-6">
              <span className="font-extrabold text-white text-lg">Menú FitCal</span>
              <button onClick={() => setMobileOpen(false)} className="p-2 rounded-lg bg-zinc-900 text-zinc-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </NavLink>
              ))}
              {user?.role === 'ADMIN' && (
                <NavLink
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-violet-300 hover:bg-violet-500/10"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Panel Admin</span>
                </NavLink>
              )}
            </nav>
            <button
              onClick={handleLogout}
              className="mt-4 flex items-center gap-2 px-3 py-3 rounded-xl text-sm font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/20"
            >
              <LogOut className="w-4 h-4" />
              Cerrar sesión
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:pl-68 pt-14 pb-24 lg:pt-0 lg:pb-8 min-h-screen w-full">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 lg:py-8">{children}</div>
      </main>

      {/* Mobile Bottom Navigation Bar (Gym thumb-friendly) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-zinc-950/95 backdrop-blur-xl border-t border-zinc-800/90 px-2 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1.5">
        <div className="grid grid-cols-5 items-center max-w-md mx-auto">
          {mobileBottomTabs.map(({ to, label, icon: Icon, primary }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                primary
                  ? `flex flex-col items-center justify-center -mt-4`
                  : `flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition ${
                      isActive ? 'text-emerald-400' : 'text-zinc-500'
                    }`
              }
            >
              {({ isActive }) =>
                primary ? (
                  <>
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition active:scale-95 ${
                        isActive
                          ? 'bg-emerald-400 text-zinc-950 shadow-emerald-500/40'
                          : 'bg-emerald-500 text-zinc-950 shadow-emerald-500/25'
                      }`}
                    >
                      <Icon className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                    <span className={`text-[10px] font-bold mt-1 ${isActive ? 'text-emerald-400' : 'text-zinc-300'}`}>
                      {label}
                    </span>
                  </>
                ) : (
                  <>
                    <Icon className="w-5 h-5" />
                    <span className="text-[10px] font-semibold">{label}</span>
                  </>
                )
              }
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
