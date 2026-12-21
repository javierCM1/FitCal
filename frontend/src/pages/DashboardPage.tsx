import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  Crown,
  Dumbbell,
  Flame,
  Play,
  Plus,
  Timer,
  TrendingUp,
  Trophy,
  Utensils,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { DailyNutritionSummary, WorkoutStatsResponse } from '../types';

const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

function formatRest(sec: number): string {
  if (!sec) return '--';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s.toString().padStart(2, '0')}s` : `${s}s`;
}

export function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<DailyNutritionSummary | null>(null);
  const [stats, setStats] = useState<WorkoutStatsResponse | null>(null);
  const [selectedExId, setSelectedExId] = useState<number | null>(null);
  const [metric, setMetric] = useState<'estimated1Rm' | 'maxWeightKg' | 'sessionVolumeKg'>('estimated1Rm');

  const todayStr = new Date().toISOString().split('T')[0];
  const todayName = DAY_NAMES[new Date().getDay()];

  useEffect(() => {
    api.get<DailyNutritionSummary>(`/api/meal-logs?date=${todayStr}`).then(setSummary).catch(() => {});
  }, [todayStr]);

  useEffect(() => {
    const q = selectedExId ? `?exerciseId=${selectedExId}` : '';
    api
      .get<WorkoutStatsResponse>(`/api/workout-stats${q}`)
      .then((res) => {
        setStats(res);
        if (!selectedExId && res.selectedExerciseId) {
          setSelectedExId(res.selectedExerciseId);
        }
      })
      .catch(() => {});
  }, [selectedExId]);

  const targetCal = summary?.targets.calories || 2200;
  const consumedCal = summary?.consumed.calories || 0;
  const calPct = Math.min(100, Math.round((consumedCal / targetCal) * 100));

  const macros = [
    {
      label: 'Proteínas',
      consumed: summary?.consumed.protein || 0,
      target: summary?.targets.protein || 150,
      color: 'bg-emerald-400',
      text: 'text-emerald-400',
    },
    {
      label: 'Carbohidratos',
      consumed: summary?.consumed.carbs || 0,
      target: summary?.targets.carbs || 250,
      color: 'bg-sky-400',
      text: 'text-sky-400',
    },
    {
      label: 'Grasas',
      consumed: summary?.consumed.fat || 0,
      target: summary?.targets.fat || 60,
      color: 'bg-amber-400',
      text: 'text-amber-400',
    },
  ];

  const metricLabel =
    metric === 'estimated1Rm'
      ? '1RM Estimado (kg)'
      : metric === 'maxWeightKg'
        ? 'Peso Máximo (kg)'
        : 'Volumen Sesión (kg)';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Resumen de hoy · {todayName}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Hola, {user?.firstName}
          </h1>
        </div>
        <div className="grid grid-cols-2 sm:flex gap-2.5">
          <Link
            to="/train"
            className="inline-flex items-center justify-center gap-2 px-4 py-3 sm:py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-sm transition shadow-lg shadow-emerald-500/20"
          >
            <Play className="w-4 h-4 fill-current" /> Entrenar ahora
          </Link>
          <Link
            to="/meals"
            className="inline-flex items-center justify-center gap-2 px-4 py-3 sm:py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-semibold text-sm transition"
          >
            <Plus className="w-4 h-4" /> Comida
          </Link>
        </div>
      </div>

      {/* ==================== WORKOUT PROGRESS SECTION ==================== */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-extrabold text-white">Progreso de Entrenamiento</h2>
          </div>
          <Link to="/train" className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1">
            Ir al registro <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Workout KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400 font-semibold">
              <span>Esta semana</span>
              <Dumbbell className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-extrabold text-white mt-2">{stats?.sessionsThisWeek ?? 0}</p>
            <p className="text-[11px] text-zinc-400 mt-0.5">{stats?.totalSessions ?? 0} sesiones totales</p>
          </div>

          <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400 font-semibold">
              <span>Días activos (30d)</span>
              <Flame className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-extrabold text-white mt-2">{stats?.activeDaysLast30 ?? 0}</p>
            <p className="text-[11px] text-zinc-400 mt-0.5">{stats?.totalSetsLogged ?? 0} series guardadas</p>
          </div>

          <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400 font-semibold">
              <span>Volumen total</span>
              <TrendingUp className="w-4 h-4 text-sky-400" />
            </div>
            <p className="text-2xl font-extrabold text-white mt-2">
              {stats ? Math.round(stats.totalVolumeKg).toLocaleString('es-AR') : 0}
              <span className="text-xs font-normal text-zinc-400"> kg</span>
            </p>
            <p className="text-[11px] text-zinc-400 mt-0.5">Carga acumulada</p>
          </div>

          <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400 font-semibold">
              <span>Descanso prom.</span>
              <Timer className="w-4 h-4 text-violet-400" />
            </div>
            <p className="text-2xl font-extrabold text-white mt-2">
              {formatRest(stats?.averageRestSeconds ?? 0)}
            </p>
            <p className="text-[11px] text-zinc-400 mt-0.5">Real entre series</p>
          </div>
        </div>

        {/* Charts Row */}
        {stats && stats.totalSetsLogged > 0 ? (
          <div className="grid lg:grid-cols-12 gap-5">
            {/* Exercise Progression Line Chart */}
            <div className="lg:col-span-7 rounded-3xl bg-zinc-900/70 border border-zinc-800/80 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-white">Evolución de fuerza por ejercicio</h3>
                  <p className="text-xs text-zinc-400">{metricLabel}</p>
                </div>
                <select
                  value={selectedExId ?? ''}
                  onChange={(e) => setSelectedExId(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-semibold text-white max-w-full sm:max-w-[220px]"
                >
                  {stats.trackedExercises.map((ex) => (
                    <option key={ex.exerciseId} value={ex.exerciseId}>
                      {ex.name} ({ex.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'estimated1Rm' as const, label: '1RM Est.' },
                  { id: 'maxWeightKg' as const, label: 'Peso Máx' },
                  { id: 'sessionVolumeKg' as const, label: 'Volumen' },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMetric(m.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      metric === m.id
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                        : 'bg-zinc-950 text-zinc-400 border border-zinc-800'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.exerciseProgression} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="date" stroke="#71717a" fontSize={11} />
                    <YAxis stroke="#71717a" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#18181b',
                        border: '1px solid #27272a',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey={metric}
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#10b981', stroke: '#09090b', strokeWidth: 2 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Weekly Volume + Muscle Breakdown */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-3xl bg-zinc-900/70 border border-zinc-800/80 p-5">
                <h3 className="text-sm font-bold text-white mb-1">Volumen Semanal (kg)</h3>
                <p className="text-xs text-zinc-400 mb-3">Últimas 8 semanas</p>
                <div className="h-36 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.weeklyVolume} margin={{ top: 0, right: 5, left: -20, bottom: 0 }}>
                      <XAxis dataKey="weekLabel" stroke="#71717a" fontSize={10} />
                      <YAxis stroke="#71717a" fontSize={10} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#18181b',
                          border: '1px solid #27272a',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="volumeKg" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-3xl bg-zinc-900/70 border border-zinc-800/80 p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-white">Mejores Marcas (PRs)</h3>
                  <Trophy className="w-4 h-4 text-amber-400" />
                </div>
                <div className="space-y-2">
                  {stats.trackedExercises.slice(0, 4).map((ex) => (
                    <div
                      key={ex.exerciseId}
                      className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-zinc-950/80 border border-zinc-800/70"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-white truncate">{ex.name}</p>
                        <p className="text-[11px] text-zinc-400">{ex.category}</p>
                      </div>
                      <div className="text-right shrink-0 ml-2">
                        <p className="font-extrabold text-amber-300">{ex.bestSetLabel}</p>
                        <p className="text-[10px] text-zinc-400">1RM ~{ex.bestEstimated1Rm}kg</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-zinc-900/60 border border-dashed border-zinc-800 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <h3 className="font-extrabold text-white text-base">Activá tus gráficos de fuerza</h3>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                Apenas registres tu primer entrenamiento en vivo, acá vas a ver tu curva de 1RM, volumen semanal y récords personales.
              </p>
            </div>
            <Link
              to="/train"
              className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-sm shrink-0 inline-flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" /> Empezar entrenamiento
            </Link>
          </div>
        )}
      </div>

      {/* ==================== NUTRITION BENTO SECTION ==================== */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Calorie Ring Card */}
        <div className="lg:col-span-5 rounded-3xl bg-zinc-900/70 border border-zinc-800/80 p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Balance Calórico</h2>
              <p className="text-xs text-zinc-400">Meta diaria según tu objetivo ({user?.healthGoal})</p>
            </div>
            <Flame className="w-5 h-5 text-emerald-400" />
          </div>

          <div className="h-52 relative flex items-center justify-center my-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                cx="50%"
                cy="50%"
                innerRadius="72%"
                outerRadius="95%"
                barSize={16}
                data={[{ value: calPct, fill: '#10b981' }]}
                startAngle={90}
                endAngle={-270}
              >
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar background={{ fill: '#27272a' }} dataKey="value" cornerRadius={10} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-extrabold text-white">{consumedCal}</span>
              <span className="text-xs text-zinc-400">de {targetCal} kcal</span>
              <span className="mt-1 text-xs font-semibold text-emerald-400">
                {Math.max(0, summary?.remaining.calories ?? targetCal)} restantes
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-zinc-800/80 text-center">
            <div>
              <p className="text-[11px] text-zinc-400">Meta</p>
              <p className="text-sm font-bold text-white">{targetCal}</p>
            </div>
            <div>
              <p className="text-[11px] text-zinc-400">Consumido</p>
              <p className="text-sm font-bold text-emerald-400">{consumedCal}</p>
            </div>
            <div>
              <p className="text-[11px] text-zinc-400">Avance</p>
              <p className="text-sm font-bold text-white">{calPct}%</p>
            </div>
          </div>
        </div>

        {/* Macros + Quick KPIs */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="rounded-3xl bg-zinc-900/70 border border-zinc-800/80 p-6">
            <h2 className="text-base font-bold text-white mb-5">Macronutrientes de hoy</h2>
            <div className="space-y-4">
              {macros.map((m) => {
                const pct = Math.min(100, Math.round((m.consumed / Math.max(1, m.target)) * 100));
                return (
                  <div key={m.label}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-medium text-zinc-300">{m.label}</span>
                      <span className="text-zinc-400">
                        <strong className={m.text}>{m.consumed}g</strong> / {m.target}g
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${m.color}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 flex-1">
            <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
                <span>IMC</span>
                <Activity className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="mt-2">
                <p className="text-xl sm:text-2xl font-extrabold text-white">{user?.bmi || '--'}</p>
                <p className="text-[11px] text-emerald-400 font-medium truncate">{user?.bmiClassification || 'Completar'}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
                <span>Comidas</span>
                <Utensils className="w-4 h-4 text-sky-400" />
              </div>
              <div className="mt-2">
                <p className="text-xl sm:text-2xl font-extrabold text-white">{summary?.items.length ?? 0}</p>
                <Link to="/meals" className="text-[11px] text-sky-400 hover:underline inline-flex items-center gap-0.5">
                  Diario <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
                <span>Plan</span>
                <Crown className={`w-4 h-4 ${user?.isPremium ? 'text-amber-400' : 'text-zinc-500'}`} />
              </div>
              <div className="mt-2">
                <p className="text-xl sm:text-2xl font-extrabold text-white">{user?.isPremium ? 'Pro' : 'Free'}</p>
                <Link to="/premium" className="text-[11px] text-amber-400 hover:underline inline-flex items-center gap-0.5">
                  {user?.isPremium ? 'Activo' : 'Mejorar'} <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
