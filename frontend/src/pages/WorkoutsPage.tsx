import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, Dumbbell, Lock, Play, Plus, Search, Timer, Trash2, X } from 'lucide-react';
import { api, resolveImageUrl } from '../lib/api';
import type { Exercise, WorkoutRoutineResponse } from '../types';

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const ROUTINES = [
  { name: 'Rutina Personalizada', pro: false },
  { name: 'Full Body', pro: false },
  { name: 'Torso Pierna', pro: true },
  { name: 'Pecho y Biceps', pro: true },
];

export function WorkoutsPage() {
  const [routine, setRoutine] = useState('Rutina Personalizada');
  const [day, setDay] = useState('Lunes');
  const [data, setData] = useState<WorkoutRoutineResponse | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [selectedEx, setSelectedEx] = useState<Exercise | null>(null);
  const [sets, setSets] = useState(4);
  const [reps, setReps] = useState(12);
  const [restMinutes, setRestMinutes] = useState(1.5);

  const loadRoutine = () => {
    api
      .get<WorkoutRoutineResponse>(
        `/api/workouts?routine=${encodeURIComponent(routine)}&day=${encodeURIComponent(day)}`
      )
      .then(setData);
  };

  useEffect(() => {
    loadRoutine();
  }, [routine, day]);

  useEffect(() => {
    if (!modalOpen) return;
    api.get<string[]>('/api/exercises/categories').then(setCategories);
  }, [modalOpen]);

  useEffect(() => {
    if (!modalOpen) return;
    const params = new URLSearchParams();
    if (search.trim()) params.set('q', search.trim());
    if (catFilter) params.set('category', catFilter);
    api.get<Exercise[]>(`/api/exercises?${params.toString()}`).then(setExercises);
  }, [modalOpen, search, catFilter]);

  const handleAddExercise = async () => {
    if (!selectedEx) return;
    await api.post('/api/workouts', {
      exerciseId: selectedEx.id,
      dayOfWeek: day,
      routineName: 'Rutina Personalizada',
      sets,
      reps,
      restMinutes,
    });
    setModalOpen(false);
    setSelectedEx(null);
    setRoutine('Rutina Personalizada');
    loadRoutine();
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/api/workouts/${id}`);
    loadRoutine();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Rutinas de Entrenamiento</h1>
          <p className="text-sm text-zinc-400">Organizá tus ejercicios por día o seguí un plan estructurado.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to={`/train?routine=${encodeURIComponent(routine)}&day=${encodeURIComponent(day)}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-sm transition"
          >
            <Play className="w-4 h-4 fill-current" /> Entrenar este día
          </Link>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-bold text-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Agregar ejercicio ({day})
          </button>
        </div>
      </div>

      {/* Routine Selector */}
      <div className="flex flex-wrap gap-2">
        {ROUTINES.map((r) => (
          <button
            key={r.name}
            onClick={() => setRoutine(r.name)}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition inline-flex items-center gap-2 cursor-pointer ${
              routine === r.name
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                : 'bg-zinc-900/70 text-zinc-400 border-zinc-800 hover:text-white'
            }`}
          >
            <span>{r.name}</span>
            {r.pro && <Crown className="w-3.5 h-3.5 text-amber-400" />}
          </button>
        ))}
      </div>

      {/* Day Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {DAYS.map((d) => {
          const hasActivity = data?.activeDays.some((ad) => ad.toLowerCase() === d.toLowerCase());
          return (
            <button
              key={d}
              onClick={() => setDay(d)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition flex items-center gap-2 shrink-0 cursor-pointer ${
                day === d
                  ? 'bg-white text-zinc-950 border-white'
                  : 'bg-zinc-900/70 text-zinc-400 border-zinc-800 hover:text-white'
              }`}
            >
              <span>{d}</span>
              {hasActivity && (
                <span className={`w-1.5 h-1.5 rounded-full ${day === d ? 'bg-emerald-600' : 'bg-emerald-400'}`} />
              )}
            </button>
          );
        })}
      </div>

      {/* Locked Premium State */}
      {data?.locked ? (
        <div className="rounded-3xl bg-gradient-to-br from-amber-500/10 via-zinc-900 to-zinc-900 border border-amber-500/30 p-10 text-center max-w-xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7 text-amber-400" />
          </div>
          <h2 className="text-xl font-extrabold text-white">Rutina exclusiva FitCal Pro</h2>
          <p className="text-sm text-zinc-400 mt-2">
            La rutina <strong className="text-white">{routine}</strong> forma parte de los programas avanzados.
            Activá FitCal Pro para desbloquear todas las rutinas prearmadas.
          </p>
          <Link
            to="/premium"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-sm transition"
          >
            <Crown className="w-4 h-4" /> Desbloquear FitCal Pro
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {data?.exercises.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl bg-zinc-900/70 border border-zinc-800/80 overflow-hidden flex flex-col"
            >
              <div className="h-44 bg-zinc-950 flex items-center justify-center overflow-hidden relative">
                {item.exercise.imageUrl ? (
                  <img
                    src={resolveImageUrl(item.exercise.imageUrl)}
                    alt={item.exercise.name}
                    className="w-full h-full object-contain p-3 bg-white/95"
                  />
                ) : (
                  <Dumbbell className="w-10 h-10 text-zinc-700" />
                )}
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-zinc-950/85 text-[11px] font-bold text-emerald-300 border border-zinc-800">
                  {item.exercise.category}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <h3 className="font-bold text-white text-base">{item.exercise.name}</h3>

                <div className="flex items-center justify-between pt-3 border-t border-zinc-800/80">
                  <div className="flex items-center gap-3 text-xs font-semibold text-zinc-300">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
                      {item.sets} × {item.reps}
                    </span>
                    <span className="inline-flex items-center gap-1 text-zinc-400">
                      <Timer className="w-3.5 h-3.5" /> {item.restMinutes} min
                    </span>
                  </div>

                  {!item.isTemplate && (
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {data && data.exercises.length === 0 && (
            <div className="sm:col-span-2 lg:col-span-3 rounded-3xl bg-zinc-900/40 border border-dashed border-zinc-800 p-12 text-center">
              <Dumbbell className="w-8 h-8 text-zinc-600 mx-auto mb-3" />
              <p className="text-sm text-zinc-400">
                No hay ejercicios asignados para <strong>{day}</strong> en <strong>{routine}</strong>.
              </p>
              {routine === 'Rutina Personalizada' && (
                <button
                  onClick={() => setModalOpen(true)}
                  className="mt-4 px-4 py-2 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold cursor-pointer"
                >
                  + Agregar ejercicio al {day}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Exercise Picker Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
              <h3 className="font-bold text-white">Agregar ejercicio a Rutina Personalizada ({day})</h3>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedEx ? (
              <div className="p-6 space-y-5">
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
                  {selectedEx.imageUrl && (
                    <img
                      src={resolveImageUrl(selectedEx.imageUrl)}
                      alt={selectedEx.name}
                      className="w-16 h-16 rounded-xl object-contain bg-white p-1"
                    />
                  )}
                  <div>
                    <p className="font-bold text-white">{selectedEx.name}</p>
                    <p className="text-xs text-emerald-400">{selectedEx.category}</p>
                  </div>
                  <button
                    onClick={() => setSelectedEx(null)}
                    className="ml-auto text-xs text-zinc-400 hover:text-white underline cursor-pointer"
                  >
                    Cambiar
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1.5">Series</label>
                    <input
                      type="number"
                      min={1}
                      value={sets}
                      onChange={(e) => setSets(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1.5">Repeticiones</label>
                    <input
                      type="number"
                      min={1}
                      value={reps}
                      onChange={(e) => setReps(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1.5">Descanso (min)</label>
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      value={restMinutes}
                      onChange={(e) => setRestMinutes(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
                    />
                  </div>
                </div>

                <button
                  onClick={handleAddExercise}
                  className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition cursor-pointer"
                >
                  Guardar en {day}
                </button>
              </div>
            ) : (
              <>
                <div className="p-5 grid sm:grid-cols-3 gap-3 border-b border-zinc-800">
                  <div className="sm:col-span-2 relative">
                    <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Buscar ejercicio..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <select
                    value={catFilter}
                    onChange={(e) => setCatFilter(e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
                  >
                    <option value="">Todos los grupos</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="overflow-y-auto grid sm:grid-cols-2 gap-3 p-5 flex-1">
                  {exercises.map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => setSelectedEx(ex)}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-emerald-500/50 text-left transition cursor-pointer"
                    >
                      {ex.imageUrl ? (
                        <img
                          src={resolveImageUrl(ex.imageUrl)}
                          alt={ex.name}
                          className="w-12 h-12 rounded-xl object-contain bg-white p-1 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-zinc-900 flex items-center justify-center shrink-0">
                          <Dumbbell className="w-5 h-5 text-zinc-600" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{ex.name}</p>
                        <p className="text-xs text-emerald-400">{ex.category}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
