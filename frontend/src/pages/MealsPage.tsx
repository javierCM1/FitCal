import { useEffect, useState } from 'react';
import { Calendar, Plus, Search, Trash2, X } from 'lucide-react';
import { api } from '../lib/api';
import type { DailyNutritionSummary, Food } from '../types';

const MEAL_TYPES = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena', 'Snack'];

export function MealsPage() {
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [summary, setSummary] = useState<DailyNutritionSummary | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [mealType, setMealType] = useState('Desayuno');
  const [servings, setServings] = useState(1);
  const [foods, setFoods] = useState<Food[]>([]);
  const [query, setQuery] = useState('');
  const [dietFilter, setDietFilter] = useState('');

  const loadSummary = async (selectedDate: string) => {
    const data = await api.get<DailyNutritionSummary>(`/api/meal-logs?date=${selectedDate}`);
    setSummary(data);
  };

  useEffect(() => {
    loadSummary(date);
  }, [date]);

  useEffect(() => {
    if (!pickerOpen) return;
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (dietFilter) params.set('diet', dietFilter);
    api.get<Food[]>(`/api/foods?${params.toString()}`).then(setFoods);
  }, [pickerOpen, query, dietFilter]);

  const handleAdd = async (foodId: number) => {
    await api.post('/api/meal-logs', {
      foodId,
      mealType,
      logDate: date,
      servings,
    });
    setPickerOpen(false);
    setServings(1);
    await loadSummary(date);
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/api/meal-logs/${id}`);
    await loadSummary(date);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Diario de Comidas</h1>
          <p className="text-sm text-zinc-400">Seguí tus calorías y macronutrientes día a día.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Calendar className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="pl-9 pr-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <button
            onClick={() => setPickerOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Agregar alimento
          </button>
        </div>
      </div>

      {/* Daily Totals */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Calorías', unit: 'kcal', c: summary.consumed.calories, t: summary.targets.calories, r: summary.remaining.calories, color: 'text-emerald-400' },
            { label: 'Proteínas', unit: 'g', c: summary.consumed.protein, t: summary.targets.protein, r: summary.remaining.protein, color: 'text-sky-400' },
            { label: 'Carbohidratos', unit: 'g', c: summary.consumed.carbs, t: summary.targets.carbs, r: summary.remaining.carbs, color: 'text-violet-400' },
            { label: 'Grasas', unit: 'g', c: summary.consumed.fat, t: summary.targets.fat, r: summary.remaining.fat, color: 'text-amber-400' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{stat.label}</p>
              <p className="mt-2 text-2xl font-extrabold text-white">
                <span className={stat.color}>{stat.c}</span>{' '}
                <span className="text-sm font-normal text-zinc-500">/ {stat.t} {stat.unit}</span>
              </p>
              <p className={`text-xs mt-1 font-medium ${stat.r < 0 ? 'text-rose-400' : 'text-zinc-400'}`}>
                {stat.r >= 0 ? `Restan ${stat.r} ${stat.unit}` : `Excedido por ${Math.abs(stat.r)} ${stat.unit}`}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Meals by Category */}
      <div className="space-y-4">
        {MEAL_TYPES.map((type) => {
          const items = summary?.items.filter((i) => i.mealType.toLowerCase() === type.toLowerCase()) || [];
          const subtotal = Math.round(items.reduce((acc, i) => acc + i.calories, 0));

          return (
            <div key={type} className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 overflow-hidden">
              <div className="px-5 py-3.5 bg-zinc-900 border-b border-zinc-800/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="font-bold text-white text-sm">{type}</h2>
                  <span className="text-xs text-zinc-400">{subtotal} kcal</span>
                </div>
                <button
                  onClick={() => {
                    setMealType(type);
                    setPickerOpen(true);
                  }}
                  className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Añadir
                </button>
              </div>

              {items.length > 0 ? (
                <div className="divide-y divide-zinc-800/60">
                  {items.map((item) => (
                    <div key={item.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-white">{item.foodName}</p>
                        <p className="text-xs text-zinc-400">
                          {item.servings}x ({item.servingSize}) · P: {item.protein}g · C: {item.carbs}g · G: {item.fat}g
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-bold text-emerald-400 whitespace-nowrap">
                          {item.calories} kcal
                        </span>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-2 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="px-5 py-4 text-xs text-zinc-500">Sin alimentos registrados en {type.toLowerCase()}.</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Food Picker Modal */}
      {pickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
              <h3 className="font-bold text-white">Agregar alimento al diario</h3>
              <button onClick={() => setPickerOpen(false)} className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 border-b border-zinc-800">
              <div className="grid sm:grid-cols-3 gap-3">
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
                >
                  {MEAL_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <select
                  value={dietFilter}
                  onChange={(e) => setDietFilter(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
                >
                  <option value="">Todas las dietas</option>
                  <option value="omnivoro">Omnívoro</option>
                  <option value="Vegetariano">Vegetariano</option>
                  <option value="Vegano">Vegano</option>
                </select>
                <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-xl px-3">
                  <span className="text-xs text-zinc-400">Porciones:</span>
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={servings}
                    onChange={(e) => setServings(Math.max(0.5, Number(e.target.value)))}
                    className="w-full py-2 bg-transparent text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar alimento por nombre o categoría..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-emerald-500 focus:outline-none text-sm"
                />
              </div>
            </div>

            <div className="overflow-y-auto divide-y divide-zinc-800/70 flex-1">
              {foods.map((food) => (
                <div key={food.id} className="px-6 py-3.5 flex items-center justify-between hover:bg-zinc-800/40 transition">
                  <div>
                    <p className="text-sm font-semibold text-white">{food.name}</p>
                    <p className="text-xs text-zinc-400">
                      {food.category} · {food.servingSize} · {food.diet} · P {food.protein}g / C {food.carbs}g / G {food.fat}g
                    </p>
                  </div>
                  <button
                    onClick={() => handleAdd(food.id)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 text-emerald-300 hover:text-zinc-950 font-bold text-xs transition cursor-pointer shrink-0"
                  >
                    + {Math.round(food.calories * servings)} kcal
                  </button>
                </div>
              ))}
              {foods.length === 0 && (
                <p className="p-8 text-center text-sm text-zinc-500">No se encontraron alimentos.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
