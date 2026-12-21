import { useEffect, useState } from 'react';
import { CalendarRange, Check, Plus } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { DailyMealPlan, Food } from '../types';

export function MealPlanPage() {
  const { user } = useAuth();
  const [plan, setPlan] = useState<DailyMealPlan[]>([]);
  const [loggedIds, setLoggedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    api.get<DailyMealPlan[]>('/api/meal-plan').then(setPlan);
  }, []);

  const quickLogToday = async (day: string, food: Food) => {
    const today = new Date().toISOString().split('T')[0];
    await api.post('/api/meal-logs', {
      foodId: food.id,
      mealType: food.category || 'Almuerzo',
      logDate: today,
      servings: 1,
    });
    setLoggedIds((prev) => ({ ...prev, [`${day}-${food.id}`]: true }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Plan Semanal de Comidas</h1>
          <p className="text-sm text-zinc-400">
            Menú sugerido automáticamente según tu preferencia alimentaria:{' '}
            <span className="text-emerald-400 font-semibold capitalize">{user?.dietPreference || 'omnívoro'}</span>
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300">
          <CalendarRange className="w-4 h-4 text-emerald-400" />
          7 días balanceados
        </div>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {plan.map((dayPlan) => (
          <div key={dayPlan.day} className="rounded-3xl bg-zinc-900/70 border border-zinc-800/80 overflow-hidden flex flex-col">
            <div className="px-5 py-4 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between">
              <h2 className="font-bold text-white">{dayPlan.day}</h2>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                {dayPlan.totalCalories} kcal
              </span>
            </div>

            <div className="p-4 space-y-3 flex-1">
              {dayPlan.meals.map((food) => {
                const key = `${dayPlan.day}-${food.id}`;
                const done = loggedIds[key];
                return (
                  <div
                    key={key}
                    className="p-3.5 rounded-2xl bg-zinc-950/70 border border-zinc-800/70 flex items-start justify-between gap-3"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                        {food.category}
                      </span>
                      <p className="text-sm font-semibold text-white mt-0.5">{food.name}</p>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {food.calories} kcal · P {food.protein}g · C {food.carbs}g · G {food.fat}g
                      </p>
                    </div>
                    <button
                      onClick={() => quickLogToday(dayPlan.day, food)}
                      disabled={done}
                      title="Agregar al diario de hoy"
                      className={`p-2 rounded-xl border text-xs font-semibold transition cursor-pointer shrink-0 ${
                        done
                          ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300'
                          : 'bg-zinc-900 hover:bg-emerald-500 border-zinc-800 text-zinc-300 hover:text-zinc-950'
                      }`}
                    >
                      {done ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
