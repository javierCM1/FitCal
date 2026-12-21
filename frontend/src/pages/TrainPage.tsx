import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  History,
  Minus,
  Play,
  Plus,
  Search,
  Square,
  Timer,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { api, resolveImageUrl } from '../lib/api';
import type {
  Exercise,
  ExerciseHistoryGroup,
  LastExercisePerformance,
  SetLogItem,
  WorkoutRoutineResponse,
  WorkoutSessionDetail,
} from '../types';

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const JS_DAY_TO_ES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const ROUTINE_OPTIONS = ['Rutina Personalizada', 'Full Body', 'Torso Pierna', 'Pecho y Biceps', 'Entrenamiento Libre'];

function formatSeconds(sec: number | null | undefined): string {
  if (sec == null || sec < 0) return '--';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}

function formatClock(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function formatDateShort(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatWeight(w: number): string {
  return Number.isInteger(w) ? String(w) : String(w);
}

export function TrainPage() {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<'live' | 'history'>('live');

  // Setup state before starting session
  const [selectedRoutine, setSelectedRoutine] = useState(
    searchParams.get('routine') || 'Rutina Personalizada'
  );
  const [selectedDay, setSelectedDay] = useState(
    searchParams.get('day') || JS_DAY_TO_ES[new Date().getDay()]
  );
  const [routinePreview, setRoutinePreview] = useState<WorkoutRoutineResponse | null>(null);

  // Active session state
  const [session, setSession] = useState<WorkoutSessionDetail | null>(null);
  const [sessionExercises, setSessionExercises] = useState<Exercise[]>([]);
  const [activeExerciseId, setActiveExerciseId] = useState<number | null>(null);
  const [lastPerfMap, setLastPerfMap] = useState<Record<number, LastExercisePerformance>>({});
  const [loadingSession, setLoadingSession] = useState(true);
  const [finishedSummary, setFinishedSummary] = useState<WorkoutSessionDetail | null>(null);

  // Per-exercise input drafts (weight, reps, notes)
  const [drafts, setDrafts] = useState<Record<number, { weight: string; reps: string; notes: string }>>({});
  const [savingSet, setSavingSet] = useState(false);
  const [lastPrBanner, setLastPrBanner] = useState<string | null>(null);

  // Live rest & elapsed timer tick (every second)
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Exercise picker & quick custom exercise modal
  const [pickerOpen, setPickerOpen] = useState(false);
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [creatingCustom, setCreatingCustom] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState('Pecho');

  // History state
  const [history, setHistory] = useState<ExerciseHistoryGroup[]>([]);
  const [historyMuscle, setHistoryMuscle] = useState('');
  const [historySearch, setHistorySearch] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Load categories once
  useEffect(() => {
    api.get<string[]>('/api/exercises/categories').then(setCategories).catch(() => {});
  }, []);

  // Load active session on mount
  useEffect(() => {
    api
      .get<WorkoutSessionDetail | null>('/api/workout-sessions/active')
      .then((active) => {
        if (active) {
          setSession(active);
          hydrateExercisesFromSession(active);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingSession(false));
  }, []);

  // Load routine preview when no active session
  useEffect(() => {
    if (session || selectedRoutine === 'Entrenamiento Libre') {
      setRoutinePreview(null);
      return;
    }
    api
      .get<WorkoutRoutineResponse>(
        `/api/workouts?routine=${encodeURIComponent(selectedRoutine)}&day=${encodeURIComponent(selectedDay)}`
      )
      .then(setRoutinePreview)
      .catch(() => setRoutinePreview(null));
  }, [session, selectedRoutine, selectedDay]);

  // Load history when tab === 'history'
  useEffect(() => {
    if (tab !== 'history') return;
    const params = new URLSearchParams();
    if (historyMuscle) params.set('category', historyMuscle);
    api.get<ExerciseHistoryGroup[]>(`/api/workout-sessions/history?${params.toString()}`).then(setHistory);
  }, [tab, historyMuscle]);

  // Load exercise catalog for picker
  useEffect(() => {
    if (!pickerOpen) return;
    const params = new URLSearchParams();
    if (search.trim()) params.set('q', search.trim());
    if (catFilter) params.set('category', catFilter);
    api.get<Exercise[]>(`/api/exercises?${params.toString()}`).then(setAllExercises);
  }, [pickerOpen, search, catFilter]);

  const fetchLastPerformance = async (exerciseId: number, currentSessionId?: number) => {
    try {
      const q = currentSessionId ? `?excludeSessionId=${currentSessionId}` : '';
      const perf = await api.get<LastExercisePerformance>(
        `/api/workout-sessions/last-performance/${exerciseId}${q}`
      );
      setLastPerfMap((prev) => ({ ...prev, [exerciseId]: perf }));
      // Auto-prefill draft with last session's first set if not yet edited
      setDrafts((prev) => {
        if (prev[exerciseId]) return prev;
        const ref = perf.lastSets[0];
        return {
          ...prev,
          [exerciseId]: {
            weight: ref ? String(ref.weightKg) : '20',
            reps: ref ? String(ref.reps) : '10',
            notes: ref?.notes || '',
          },
        };
      });
    } catch {
      // ignore
    }
  };

  const hydrateExercisesFromSession = async (active: WorkoutSessionDetail) => {
    const map = new Map<number, Exercise>();
    // 1. Pull planned exercises from that routine & day if applicable
    if (active.routineName && active.routineName !== 'Entrenamiento Libre' && active.dayOfWeek) {
      try {
        const plan = await api.get<WorkoutRoutineResponse>(
          `/api/workouts?routine=${encodeURIComponent(active.routineName)}&day=${encodeURIComponent(active.dayOfWeek)}`
        );
        if (!plan.locked) {
          plan.exercises.forEach((item) => map.set(item.exercise.id, item.exercise));
        }
      } catch {
        // ignore
      }
    }
    // 2. Include any exercises already logged in this session
    active.sets.forEach((s) => map.set(s.exercise.id, s.exercise));
    const list = Array.from(map.values());
    setSessionExercises(list);
    if (list.length > 0) {
      setActiveExerciseId((prev) => prev ?? list[0].id);
      list.forEach((ex) => fetchLastPerformance(ex.id, active.id));
    }
  };

  const handleStartSession = async () => {
    setFinishedSummary(null);
    const started = await api.post<WorkoutSessionDetail>('/api/workout-sessions/start', {
      routineName: selectedRoutine,
      dayOfWeek: selectedDay,
      forceNew: false,
    });
    setSession(started);
    await hydrateExercisesFromSession(started);
  };

  const handleAddExerciseToSession = (ex: Exercise) => {
    setSessionExercises((prev) => (prev.some((e) => e.id === ex.id) ? prev : [...prev, ex]));
    setActiveExerciseId(ex.id);
    fetchLastPerformance(ex.id, session?.id);
    setPickerOpen(false);
  };

  const handleCreateCustomExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const created = await api.post<Exercise>('/api/exercises', {
      name: customName.trim(),
      category: customCategory.trim() || 'General',
    });
    setCustomName('');
    setCreatingCustom(false);
    if (!categories.includes(created.category)) {
      setCategories((prev) => [...prev, created.category].sort());
    }
    handleAddExerciseToSession(created);
  };

  const getDraft = (exId: number) => drafts[exId] || { weight: '20', reps: '10', notes: '' };

  const updateDraft = (exId: number, patch: Partial<{ weight: string; reps: string; notes: string }>) => {
    setDrafts((prev) => ({
      ...prev,
      [exId]: { ...(prev[exId] || { weight: '20', reps: '10', notes: '' }), ...patch },
    }));
  };

  const stepWeight = (exId: number, delta: number) => {
    const cur = parseFloat(getDraft(exId).weight.replace(',', '.')) || 0;
    const next = Math.max(0, Math.round((cur + delta) * 10) / 10);
    updateDraft(exId, { weight: String(next) });
  };

  const stepReps = (exId: number, delta: number) => {
    const cur = parseInt(getDraft(exId).reps, 10) || 0;
    const next = Math.max(1, cur + delta);
    updateDraft(exId, { reps: String(next) });
  };

  const handleLogSet = async (ex: Exercise) => {
    if (!session || savingSet) return;
    const d = getDraft(ex.id);
    const weightKg = parseFloat(d.weight.replace(',', '.'));
    const reps = parseInt(d.reps, 10);
    if (Number.isNaN(weightKg) || weightKg < 0 || Number.isNaN(reps) || reps <= 0) return;

    setSavingSet(true);
    try {
      const saved = await api.post<SetLogItem>(`/api/workout-sessions/${session.id}/sets`, {
        exerciseId: ex.id,
        weightKg,
        reps,
        notes: d.notes || null,
      });

      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate?.(35);
      }

      if (saved.isPr) {
        setLastPrBanner(`🏆 ¡Nuevo PR en ${ex.name}! ${formatWeight(saved.weightKg)}kg × ${saved.reps}`);
        setTimeout(() => setLastPrBanner(null), 5000);
      }

      setSession((prev) => {
        if (!prev) return prev;
        const nextSets = [...prev.sets, saved];
        const totalVol = Math.round(nextSets.reduce((sum, s) => sum + s.volumeKg, 0) * 10) / 10;
        return {
          ...prev,
          sets: nextSets,
          totalSets: nextSets.length,
          totalVolumeKg: totalVol,
          lastSetLoggedAt: saved.loggedAt,
        };
      });
    } finally {
      setSavingSet(false);
    }
  };

  const handleDeleteSet = async (setId: number) => {
    if (!session) return;
    await api.delete(`/api/workout-sessions/sets/${setId}`);
    setSession((prev) => {
      if (!prev) return prev;
      const nextSets = prev.sets.filter((s) => s.id !== setId);
      const totalVol = Math.round(nextSets.reduce((sum, s) => sum + s.volumeKg, 0) * 10) / 10;
      const lastAt = nextSets.length > 0 ? nextSets[nextSets.length - 1].loggedAt : null;
      return {
        ...prev,
        sets: nextSets,
        totalSets: nextSets.length,
        totalVolumeKg: totalVol,
        lastSetLoggedAt: lastAt,
      };
    });
  };

  const handleFinishSession = async () => {
    if (!session) return;
    if (session.sets.length === 0 && !confirm('Todavía no registraste series. ¿Finalizar sesión igual?')) {
      return;
    }
    const done = await api.post<WorkoutSessionDetail>(`/api/workout-sessions/${session.id}/finish`, {});
    setFinishedSummary(done);
    setSession(null);
    setSessionExercises([]);
    setActiveExerciseId(null);
  };

  // Live timers derived from timestamps
  const liveRestSeconds = useMemo(() => {
    if (!session?.lastSetLoggedAt) return null;
    const diff = Math.floor((nowMs - new Date(session.lastSetLoggedAt).getTime()) / 1000);
    return Math.max(0, diff);
  }, [session?.lastSetLoggedAt, nowMs]);

  const liveElapsedMinutes = useMemo(() => {
    if (!session?.startedAt) return 0;
    return Math.max(0, Math.floor((nowMs - new Date(session.startedAt).getTime()) / 60000));
  }, [session?.startedAt, nowMs]);

  const filteredHistory = useMemo(() => {
    if (!historySearch.trim()) return history;
    const q = historySearch.toLowerCase();
    return history.filter(
      (g) =>
        g.exercise.name.toLowerCase().includes(q) ||
        g.exercise.category.toLowerCase().includes(q) ||
        g.sets.some((s) => s.notes?.toLowerCase().includes(q))
    );
  }, [history, historySearch]);

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      {/* Top Mode Switcher (Big thumb-friendly tabs) */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-zinc-900 border border-zinc-800">
        <button
          onClick={() => setTab('live')}
          className={`h-11 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
            tab === 'live'
              ? 'bg-emerald-500 text-zinc-950 shadow-md'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Play className="w-4 h-4 fill-current" />
          Entrenar {session && <span className="w-2 h-2 rounded-full bg-zinc-950 animate-pulse" />}
        </button>
        <button
          onClick={() => setTab('history')}
          className={`h-11 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
            tab === 'history'
              ? 'bg-emerald-500 text-zinc-950 shadow-md'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <History className="w-4 h-4" />
          Historial
        </button>
      </div>

      {/* PR Toast Banner */}
      {lastPrBanner && (
        <div className="p-3.5 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-sm font-bold text-center animate-pulse">
          {lastPrBanner}
        </div>
      )}

      {/* ==================== TAB: LIVE WORKOUT ==================== */}
      {tab === 'live' && (
        <>
          {finishedSummary && !session && (
            <div className="rounded-3xl bg-emerald-500/10 border border-emerald-500/30 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-300 font-extrabold">
                  <CheckCircle2 className="w-5 h-5" /> ¡Entrenamiento guardado!
                </div>
                <button
                  onClick={() => setFinishedSummary(null)}
                  className="text-xs text-zinc-400 hover:text-white"
                >
                  Cerrar
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 rounded-2xl bg-zinc-950/70">
                  <p className="text-[11px] text-zinc-400">Duración</p>
                  <p className="text-lg font-extrabold text-white">{finishedSummary.durationMinutes} min</p>
                </div>
                <div className="p-3 rounded-2xl bg-zinc-950/70">
                  <p className="text-[11px] text-zinc-400">Series</p>
                  <p className="text-lg font-extrabold text-emerald-400">{finishedSummary.totalSets}</p>
                </div>
                <div className="p-3 rounded-2xl bg-zinc-950/70">
                  <p className="text-[11px] text-zinc-400">Volumen</p>
                  <p className="text-lg font-extrabold text-white">{Math.round(finishedSummary.totalVolumeKg)} kg</p>
                </div>
              </div>
            </div>
          )}

          {loadingSession ? (
            <div className="py-16 text-center text-sm text-zinc-500">Cargando entrenamiento...</div>
          ) : !session ? (
            /* START NEW SESSION CARD */
            <div className="rounded-3xl bg-zinc-900/80 border border-zinc-800 p-5 sm:p-6 space-y-5">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-white">Nuevo entrenamiento</h1>
                <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                  Registrá peso, repeticiones, hora exacta y descanso real entre series con una sola mano.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Rutina
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ROUTINE_OPTIONS.map((r) => (
                      <button
                        key={r}
                        onClick={() => setSelectedRoutine(r)}
                        className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          selectedRoutine === r
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-zinc-950 text-zinc-400 border-zinc-800'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedRoutine !== 'Entrenamiento Libre' && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Día de la rutina
                    </label>
                    <div className="flex gap-1.5 overflow-x-auto pb-1">
                      {DAYS.map((d) => (
                        <button
                          key={d}
                          onClick={() => setSelectedDay(d)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold border shrink-0 transition cursor-pointer ${
                            selectedDay === d
                              ? 'bg-white text-zinc-950 border-white'
                              : 'bg-zinc-950 text-zinc-400 border-zinc-800'
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {routinePreview && !routinePreview.locked && routinePreview.exercises.length > 0 && (
                <div className="rounded-2xl bg-zinc-950/80 border border-zinc-800/80 p-4 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Ejercicios del día ({routinePreview.exercises.length})
                  </p>
                  <div className="space-y-1.5">
                    {routinePreview.exercises.map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-xs text-zinc-300">
                        <span className="font-medium truncate">{item.exercise.name}</span>
                        <span className="text-zinc-500 shrink-0 ml-2">
                          {item.sets} × {item.reps}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={handleStartSession}
                className="w-full h-14 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-zinc-950 font-extrabold text-base transition shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                Iniciar entrenamiento
              </button>
            </div>
          ) : (
            /* ACTIVE SESSION LIVE VIEW */
            <div className="space-y-4">
              {/* Sticky Live Timer & Stats Header */}
              <div className="sticky top-14 lg:top-2 z-20 rounded-2xl bg-zinc-900/95 backdrop-blur-xl border border-emerald-500/30 p-3.5 shadow-xl">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                      <p className="text-sm font-extrabold text-white truncate">{session.routineName}</p>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {liveElapsedMinutes} min · {session.totalSets} series · {Math.round(session.totalVolumeKg)} kg
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {/* Live Rest Timer */}
                    <div className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-center min-w-[78px]">
                      <p className="text-[9px] uppercase tracking-wider text-zinc-400 font-bold">Descanso</p>
                      <p className="text-sm font-extrabold text-emerald-400 tabular-nums">
                        {liveRestSeconds !== null ? formatSeconds(liveRestSeconds) : '0s'}
                      </p>
                    </div>

                    <button
                      onClick={handleFinishSession}
                      className="h-10 px-3.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer active:scale-95 transition"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      Fin
                    </button>
                  </div>
                </div>
              </div>

              {/* Exercise Cards */}
              <div className="space-y-3">
                {sessionExercises.map((ex) => {
                  const setsToday = session.sets.filter((s) => s.exercise.id === ex.id);
                  const lastPerf = lastPerfMap[ex.id];
                  const isOpen = activeExerciseId === ex.id;
                  const draft = getDraft(ex.id);

                  return (
                    <div
                      key={ex.id}
                      className={`rounded-3xl border transition overflow-hidden ${
                        isOpen
                          ? 'bg-zinc-900/90 border-emerald-500/40 shadow-lg'
                          : 'bg-zinc-900/60 border-zinc-800/80'
                      }`}
                    >
                      {/* Exercise Header */}
                      <button
                        type="button"
                        onClick={() => {
                          setActiveExerciseId(isOpen ? null : ex.id);
                          if (!lastPerf) fetchLastPerformance(ex.id, session.id);
                        }}
                        className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {ex.imageUrl ? (
                            <img
                              src={resolveImageUrl(ex.imageUrl)}
                              alt={ex.name}
                              className="w-11 h-11 rounded-xl object-contain bg-white p-1 shrink-0"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0">
                              <Dumbbell className="w-5 h-5 text-emerald-400" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-white text-sm sm:text-base truncate">{ex.name}</p>
                            <p className="text-xs text-zinc-400">
                              {ex.category} ·{' '}
                              <span className="text-emerald-400 font-semibold">{setsToday.length} series hoy</span>
                            </p>
                          </div>
                        </div>

                        <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 shrink-0">
                          {isOpen ? 'Ocultar' : 'Registrar'}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="px-4 pb-4 space-y-3.5 border-t border-zinc-800/80 pt-3.5">
                          {/* Last Session Reference (like WhatsApp last message!) */}
                          {lastPerf && lastPerf.lastSets.length > 0 && (
                            <div className="p-3 rounded-2xl bg-zinc-950/90 border border-zinc-800 space-y-2">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-bold text-zinc-400 uppercase tracking-wider">
                                  Última vez ({lastPerf.lastDate ? formatDateShort(lastPerf.lastDate) : ''})
                                </span>
                                <span className="text-amber-400 font-bold inline-flex items-center gap-1">
                                  <Trophy className="w-3 h-3" /> Máx: {formatWeight(lastPerf.bestWeightKg)}kg
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {lastPerf.lastSets.map((ls) => (
                                  <button
                                    key={ls.id}
                                    type="button"
                                    onClick={() =>
                                      updateDraft(ex.id, {
                                        weight: String(ls.weightKg),
                                        reps: String(ls.reps),
                                        notes: ls.notes || '',
                                      })
                                    }
                                    title="Tocar para copiar este peso y reps"
                                    className="px-2.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-emerald-500/20 border border-zinc-800 hover:border-emerald-500/40 text-xs text-zinc-200 font-semibold transition cursor-pointer active:scale-95"
                                  >
                                    {formatWeight(ls.weightKg)}kg × {ls.reps}
                                    {ls.notes ? <span className="text-zinc-400 font-normal"> · {ls.notes}</span> : null}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Sets already logged today */}
                          {setsToday.length > 0 && (
                            <div className="space-y-1.5">
                              {setsToday.map((s) => (
                                <div
                                  key={s.id}
                                  className="px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800/80 flex items-center justify-between gap-2"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="w-6 h-6 rounded-lg bg-emerald-500/15 text-emerald-300 text-xs font-extrabold flex items-center justify-center shrink-0">
                                      {s.setNumber}
                                    </span>
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-sm font-extrabold text-white">
                                          {formatWeight(s.weightKg)} kg × {s.reps}
                                        </span>
                                        {s.isPr && (
                                          <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-extrabold">
                                            PR
                                          </span>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                                        <span className="inline-flex items-center gap-0.5">
                                          <Clock className="w-3 h-3" /> {formatClock(s.loggedAt)}
                                        </span>
                                        {s.restSecondsActual != null && (
                                          <span className="inline-flex items-center gap-0.5 text-emerald-400">
                                            <Timer className="w-3 h-3" /> {formatSeconds(s.restSecondsActual)}
                                          </span>
                                        )}
                                        {s.notes && <span className="truncate text-zinc-300">· {s.notes}</span>}
                                      </div>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteSet(s.id)}
                                    className="p-2 rounded-lg text-zinc-500 hover:text-rose-400 active:scale-90 cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* ONE-HANDED MOBILE SET INPUT */}
                          <div className="p-3.5 rounded-2xl bg-zinc-950/90 border border-emerald-500/25 space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              {/* Weight (kg) */}
                              <div>
                                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                                  Peso (kg)
                                </label>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => stepWeight(ex.id, -2.5)}
                                    className="w-10 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300 active:scale-95 cursor-pointer shrink-0"
                                  >
                                    <Minus className="w-4 h-4" />
                                  </button>
                                  <input
                                    type="text"
                                    inputMode="decimal"
                                    value={draft.weight}
                                    onChange={(e) => updateDraft(ex.id, { weight: e.target.value })}
                                    className="w-full h-12 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:outline-none text-center text-lg font-extrabold text-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => stepWeight(ex.id, 2.5)}
                                    className="w-10 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300 active:scale-95 cursor-pointer shrink-0"
                                  >
                                    <Plus className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>

                              {/* Reps */}
                              <div>
                                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                                  Repeticiones
                                </label>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => stepReps(ex.id, -1)}
                                    className="w-10 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300 active:scale-95 cursor-pointer shrink-0"
                                  >
                                    <Minus className="w-4 h-4" />
                                  </button>
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    value={draft.reps}
                                    onChange={(e) => updateDraft(ex.id, { reps: e.target.value })}
                                    className="w-full h-12 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:outline-none text-center text-lg font-extrabold text-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => stepReps(ex.id, 1)}
                                    className="w-10 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300 active:scale-95 cursor-pointer shrink-0"
                                  >
                                    <Plus className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </div>

                            <input
                              type="text"
                              value={draft.notes}
                              onChange={(e) => updateDraft(ex.id, { notes: e.target.value })}
                              placeholder="Nota opcional (ej: barra hexagonal, mancuernas, al fallo...)"
                              className="w-full h-10 px-3 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:outline-none text-xs text-zinc-200 placeholder:text-zinc-500"
                            />

                            <button
                              type="button"
                              disabled={savingSet}
                              onClick={() => handleLogSet(ex)}
                              className="w-full h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-50 text-zinc-950 font-extrabold text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-emerald-500/20"
                            >
                              <Check className="w-5 h-5 stroke-[3]" />
                              Guardar serie #{setsToday.length + 1}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Add Any Exercise Button */}
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="w-full h-13 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-dashed border-zinc-700 text-emerald-400 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer active:scale-[0.99]"
              >
                <Plus className="w-5 h-5" />
                Agregar ejercicio a este entrenamiento
              </button>
            </div>
          )}
        </>
      )}

      {/* ==================== TAB: HISTORY TIMELINE ==================== */}
      {tab === 'history' && (
        <div className="space-y-4">
          {/* Muscle Group Chips (replaces WhatsApp groups!) */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setHistoryMuscle('')}
              className={`px-4 py-2 rounded-xl text-xs font-bold border shrink-0 transition cursor-pointer ${
                historyMuscle === ''
                  ? 'bg-emerald-500 text-zinc-950 border-emerald-500'
                  : 'bg-zinc-900 text-zinc-400 border-zinc-800'
              }`}
            >
              Todos
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setHistoryMuscle(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border shrink-0 transition cursor-pointer ${
                  historyMuscle === cat
                    ? 'bg-emerald-500 text-zinc-950 border-emerald-500'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="Filtrar historial por ejercicio o nota..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-zinc-900 border border-zinc-800 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {filteredHistory.length === 0 ? (
            <div className="rounded-3xl bg-zinc-900/50 border border-dashed border-zinc-800 p-12 text-center space-y-2">
              <Flame className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="text-sm text-zinc-400">Todavía no registraste series en este filtro.</p>
              <button
                onClick={() => setTab('live')}
                className="mt-2 px-4 py-2 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold cursor-pointer"
              >
                Iniciar mi primer entrenamiento
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredHistory.map((group) => (
                <div
                  key={`${group.sessionId}-${group.exercise.id}`}
                  className="rounded-3xl bg-zinc-900/80 border border-zinc-800/80 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                        {formatDateShort(group.date)} · {group.exercise.category}
                      </span>
                      <h3 className="font-extrabold text-white text-base mt-0.5">{group.exercise.name}</h3>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-white">{Math.round(group.totalVolumeKg)} kg vol</p>
                      <p className="text-[11px] text-amber-400 font-semibold">1RM est: {group.bestEstimated1Rm} kg</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {group.sets.map((s) => (
                      <div
                        key={s.id}
                        className="px-3 py-2 rounded-xl bg-zinc-950/90 border border-zinc-800/70 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-zinc-500 font-mono">{formatClock(s.loggedAt)}</span>
                          <span className="font-extrabold text-white text-sm">
                            {formatWeight(s.weightKg)}kg × {s.reps}
                          </span>
                          {s.notes && <span className="text-zinc-400 truncate">({s.notes})</span>}
                        </div>
                        {s.restSecondsActual != null && (
                          <span className="text-[11px] font-semibold text-emerald-400 shrink-0 inline-flex items-center gap-1">
                            <Timer className="w-3 h-3" /> {formatSeconds(s.restSecondsActual)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== EXERCISE PICKER + CREATE CUSTOM MODAL ==================== */}
      {pickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
          <div className="w-full max-w-xl rounded-t-3xl sm:rounded-3xl bg-zinc-900 border-t sm:border border-zinc-800 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
              <h3 className="font-extrabold text-white text-base">
                {creatingCustom ? 'Crear ejercicio nuevo' : 'Elegir ejercicio'}
              </h3>
              <button
                onClick={() => {
                  setPickerOpen(false);
                  setCreatingCustom(false);
                }}
                className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {creatingCustom ? (
              <form onSubmit={handleCreateCustomExercise} className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Nombre del ejercicio
                  </label>
                  <input
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Ej: Press banca barra hexagonal"
                    className="w-full h-12 px-4 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Grupo muscular
                  </label>
                  <input
                    required
                    list="muscle-groups-list"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    className="w-full h-12 px-4 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                  <datalist id="muscle-groups-list">
                    {categories.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setCreatingCustom(false)}
                    className="h-12 rounded-xl bg-zinc-800 text-zinc-200 font-bold text-sm cursor-pointer"
                  >
                    Volver
                  </button>
                  <button
                    type="submit"
                    className="h-12 rounded-xl bg-emerald-500 text-zinc-950 font-extrabold text-sm cursor-pointer"
                  >
                    Crear y agregar
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="p-4 space-y-2.5 border-b border-zinc-800">
                  <div className="relative">
                    <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Buscar ejercicio (ej: press, curl, sentadilla)..."
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-zinc-950 border border-zinc-800 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={catFilter}
                      onChange={(e) => setCatFilter(e.target.value)}
                      className="flex-1 h-10 px-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs"
                    >
                      <option value="">Todos los músculos</option>
                      {categories.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomName(search);
                        setCreatingCustom(true);
                      }}
                      className="h-10 px-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold shrink-0 cursor-pointer"
                    >
                      + Crear nuevo
                    </button>
                  </div>
                </div>

                <div className="overflow-y-auto p-4 space-y-2 flex-1">
                  {allExercises.map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => handleAddExerciseToSession(ex)}
                      className="w-full p-3 rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-emerald-500/50 flex items-center gap-3 text-left transition active:scale-[0.99] cursor-pointer"
                    >
                      {ex.imageUrl ? (
                        <img
                          src={resolveImageUrl(ex.imageUrl)}
                          alt={ex.name}
                          className="w-11 h-11 rounded-xl object-contain bg-white p-1 shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-xl bg-zinc-900 flex items-center justify-center shrink-0">
                          <Dumbbell className="w-5 h-5 text-zinc-500" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-white truncate">{ex.name}</p>
                        <p className="text-xs text-emerald-400">{ex.category}</p>
                      </div>
                      <Plus className="w-5 h-5 text-zinc-400 shrink-0" />
                    </button>
                  ))}
                  {allExercises.length === 0 && (
                    <div className="py-8 text-center space-y-2">
                      <p className="text-sm text-zinc-500">No encontramos ese ejercicio en el catálogo.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomName(search);
                          setCreatingCustom(true);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs cursor-pointer"
                      >
                        + Crear "{search || 'nuevo ejercicio'}"
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
