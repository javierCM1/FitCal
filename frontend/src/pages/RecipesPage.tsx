import { useEffect, useState } from 'react';
import { Clock, Flame, Search, UtensilsCrossed, X } from 'lucide-react';
import { api, resolveImageUrl } from '../lib/api';
import type { Recipe } from '../types';

export function RecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Recipe | null>(null);

  useEffect(() => {
    const url = query.trim() ? `/api/recipes?q=${encodeURIComponent(query.trim())}` : '/api/recipes';
    api.get<Recipe[]>(url).then(setRecipes);
  }, [query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Recetario FitCal</h1>
          <p className="text-sm text-zinc-400">Explorá recetas saludables por nombre o ingrediente.</p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar receta o ingrediente..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-emerald-500 focus:outline-none text-sm"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {recipes.map((recipe) => (
          <button
            key={recipe.id}
            type="button"
            onClick={() => setSelected(recipe)}
            className="text-left rounded-3xl bg-zinc-900/70 border border-zinc-800/80 overflow-hidden hover:border-emerald-500/40 transition group cursor-pointer flex flex-col"
          >
            <div className="h-44 w-full bg-zinc-950 overflow-hidden relative">
              {recipe.imageUrl ? (
                <img
                  src={resolveImageUrl(recipe.imageUrl)}
                  alt={recipe.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-700">
                  <UtensilsCrossed className="w-10 h-10" />
                </div>
              )}
              <div className="absolute bottom-3 left-3 flex gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-950/85 backdrop-blur-md text-xs font-semibold text-emerald-300 border border-zinc-800">
                  <Flame className="w-3 h-3" /> {recipe.calories} kcal
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-950/85 backdrop-blur-md text-xs font-semibold text-zinc-200 border border-zinc-800">
                  <Clock className="w-3 h-3" /> {recipe.prepTimeMinutes} min
                </span>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col">
              <h2 className="font-bold text-white text-base group-hover:text-emerald-300 transition">
                {recipe.name}
              </h2>
              <p className="text-xs text-zinc-400 mt-2 line-clamp-2">{recipe.ingredients}</p>
            </div>
          </button>
        ))}
      </div>

      {recipes.length === 0 && (
        <div className="py-16 text-center text-sm text-zinc-500">No se encontraron recetas para "{query}".</div>
      )}

      {/* Recipe Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl bg-zinc-900 border border-zinc-800 overflow-hidden shadow-2xl max-h-[88vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {selected.imageUrl && (
              <div className="h-56 w-full bg-zinc-950 relative shrink-0">
                <img
                  src={resolveImageUrl(selected.imageUrl)}
                  alt={selected.name}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => setSelected(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-zinc-950/80 text-white hover:bg-zinc-900 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            <div className="p-6 overflow-y-auto space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-white">{selected.name}</h2>
                  <div className="flex gap-3 mt-2 text-xs font-semibold">
                    <span className="text-emerald-400 inline-flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5" /> {selected.calories} kcal
                    </span>
                    <span className="text-zinc-400 inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {selected.prepTimeMinutes} minutos
                    </span>
                  </div>
                </div>
                {!selected.imageUrl && (
                  <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400">
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2.5">Ingredientes</h3>
                <div className="flex flex-wrap gap-2">
                  {selected.ingredients.split(',').map((ing, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
                    >
                      {ing.trim()}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">Preparación</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">{selected.preparation}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
