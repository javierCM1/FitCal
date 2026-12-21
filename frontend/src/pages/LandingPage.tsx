import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  Crown,
  Dumbbell,
  Flame,
  Sparkles,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    icon: Utensils,
    title: 'Diario de Calorías y Macros',
    desc: 'Registrá tus comidas por fecha y visualizá al instante proteínas, carbohidratos y grasas restantes.',
    accent: 'from-emerald-500/20 to-teal-500/5 text-emerald-400 border-emerald-500/20',
  },
  {
    icon: Dumbbell,
    title: 'Rutinas y +120 Ejercicios',
    desc: 'Armá tu rutina personalizada día por día con series, repeticiones y descansos, o usá planes prearmados.',
    accent: 'from-sky-500/20 to-cyan-500/5 text-sky-400 border-sky-500/20',
  },
  {
    icon: BookOpen,
    title: 'Recetario y Plan Semanal',
    desc: 'Menú semanal automático adaptado a tu dieta (omnívora, vegetariana o vegana) con recetas paso a paso.',
    accent: 'from-amber-500/20 to-orange-500/5 text-amber-400 border-amber-500/20',
  },
  {
    icon: Calculator,
    title: 'Calculadora IMC y TDEE',
    desc: 'Calculá tu metabolismo basal, IMC y objetivo calórico según tu nivel de actividad y meta física.',
    accent: 'from-violet-500/20 to-fuchsia-500/5 text-violet-400 border-violet-500/20',
  },
];

export function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 relative overflow-hidden">
      {/* Background Glows */}
      <div className="pointer-events-none absolute top-[-12rem] left-1/2 -translate-x-1/2 w-[56rem] h-[32rem] rounded-full bg-emerald-500/15 blur-[130px]" />
      <div className="pointer-events-none absolute top-[28rem] right-[-10rem] w-[30rem] h-[30rem] rounded-full bg-teal-500/10 blur-[120px]" />

      {/* Navbar */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/25">
            <Flame className="w-5 h-5 text-zinc-950 stroke-[2.5]" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-white">FitCal</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
          <a href="#features" className="hover:text-white transition">Funciones</a>
          <a href="#pricing" className="hover:text-white transition">Planes</a>
          <a href="#about" className="hover:text-white transition">Nosotros</a>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <Link
              to="/dashboard"
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition flex items-center gap-2"
            >
              Ir al Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-900 transition"
              >
                Iniciar sesión
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition shadow-lg shadow-emerald-500/20"
              >
                Comenzar gratis
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-24 lg:pt-24 lg:pb-32">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-semibold mb-8">
            <Sparkles className="w-3.5 h-3.5" />
            FitCal 2.0 — Tu plataforma integral de salud y rendimiento
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
            Controlá tu nutrición y{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              entrenamiento
            </span>{' '}
            en un solo lugar
          </h1>

          <p className="mt-6 text-lg text-zinc-400 leading-relaxed max-w-2xl mx-auto">
            Calculá tus calorías y macronutrientes exactos, planificá tus comidas semanales según tu dieta y
            organizá tus rutinas de gimnasio con seguimiento diario.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to={user ? '/dashboard' : '/register'}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-base transition shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-2"
            >
              Crear mi cuenta gratis
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-semibold text-base transition"
            >
              Probar con cuenta demo
            </Link>
          </div>
        </div>

        {/* Metrics Strip */}
        <div className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {[
            { value: '80+', label: 'Alimentos con macros' },
            { value: '70+', label: 'Recetas paso a paso' },
            { value: '125+', label: 'Ejercicios ilustrados' },
            { value: '100%', label: 'Planes personalizados' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-zinc-900/60 border border-zinc-800/80 p-5 text-center backdrop-blur-sm"
            >
              <p className="text-3xl font-extrabold text-white">{stat.value}</p>
              <p className="text-xs text-zinc-400 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-zinc-900">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Todo lo que necesitás para progresar</h2>
          <p className="mt-3 text-zinc-400">
            Herramientas precisas diseñadas para que sostener buenos hábitos sea simple y medible.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc, accent }) => (
            <div
              key={title}
              className="rounded-2xl bg-zinc-900/60 border border-zinc-800/80 p-6 hover:border-zinc-700 transition group"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br border flex items-center justify-center mb-5 ${accent}`}>
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="relative z-10 max-w-5xl mx-auto px-6 py-20 border-t border-zinc-900">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Planes simples y transparentes</h2>
          <p className="mt-3 text-zinc-400">Empezá gratis hoy y desbloqueá rutinas avanzadas cuando quieras.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="rounded-3xl bg-zinc-900/60 border border-zinc-800 p-8 flex flex-col">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Plan Free</span>
            <p className="mt-3 text-4xl font-extrabold text-white">
              $0 <span className="text-sm font-normal text-zinc-400">/ siempre</span>
            </p>
            <ul className="mt-8 space-y-3.5 text-sm text-zinc-300 flex-1">
              {[
                'Contador diario de calorías y macronutrientes',
                'Calculadora de IMC, BMR y objetivos diarios',
                'Plan de comidas semanal según tu dieta',
                'Acceso completo al recetario y biblioteca de ejercicios',
                'Rutina personalizada + Rutina Full Body',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/register"
              className="mt-8 w-full py-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-sm text-center transition"
            >
              Empezar gratis
            </Link>
          </div>

          <div className="rounded-3xl bg-gradient-to-b from-emerald-500/15 via-zinc-900/90 to-zinc-900 border border-emerald-500/35 p-8 flex flex-col relative">
            <span className="absolute top-6 right-6 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
              <Crown className="w-3.5 h-3.5" /> Recomendado
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">FitCal Pro</span>
            <p className="mt-3 text-4xl font-extrabold text-white">
              $4.990 <span className="text-sm font-normal text-zinc-400">ARS / pago único</span>
            </p>
            <ul className="mt-8 space-y-3.5 text-sm text-zinc-200 flex-1">
              {[
                'Todo lo incluido en el Plan Free',
                'Rutinas avanzadas desbloqueadas (Torso Pierna, Pecho y Bíceps)',
                'Insignia Pro en tu perfil',
                'Integración segura con Mercado Pago',
                'Acceso prioritario a futuras funciones',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              to={user ? '/premium' : '/register'}
              className="mt-8 w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm text-center transition shadow-lg shadow-emerald-500/25"
            >
              Obtener FitCal Pro
            </Link>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="relative z-10 max-w-5xl mx-auto px-6 py-20 border-t border-zinc-900">
        <div className="rounded-3xl bg-zinc-900/60 border border-zinc-800 p-8 sm:p-12 flex flex-col md:flex-row items-center gap-8">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center shrink-0">
            <TrendingUp className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-white">Sobre FitCal</h3>
            <p className="mt-2 text-zinc-400 leading-relaxed">
              FitCal nació como una plataforma pensada para simplificar el seguimiento nutricional y deportivo.
              En esta versión 2.0 fue reconstruida desde cero con Spring Boot 3, PostgreSQL y React + TypeScript
              para ofrecer velocidad, seguridad moderna y una experiencia visual clara en cualquier dispositivo.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-900 py-8 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} FitCal — Nutrición & Entrenamiento Inteligente
      </footer>
    </div>
  );
}
