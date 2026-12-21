import React, { useEffect, useState } from 'react';
import { BookOpen, Dumbbell, Pencil, Plus, Search, Trash2, Upload, Utensils, X } from 'lucide-react';
import { api, resolveImageUrl } from '../lib/api';
import type { Exercise, Food, Recipe } from '../types';

type Tab = 'foods' | 'recipes' | 'exercises';

export function AdminPage() {
  const [tab, setTab] = useState<Tab>('foods');
  const [query, setQuery] = useState('');
  const [foods, setFoods] = useState<Food[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string | number>>({});
  const [uploading, setUploading] = useState(false);

  const loadData = () => {
    const q = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
    if (tab === 'foods') api.get<Food[]>(`/api/foods${q}`).then(setFoods);
    if (tab === 'recipes') api.get<Recipe[]>(`/api/recipes${q}`).then(setRecipes);
    if (tab === 'exercises') api.get<Exercise[]>(`/api/exercises${q}`).then(setExercises);
  };

  useEffect(() => {
    loadData();
  }, [tab, query]);

  const openCreate = () => {
    setEditingId(null);
    if (tab === 'foods') {
      setForm({ name: '', calories: 250, protein: 15, fat: 8, carbs: 30, category: 'Almuerzo', servingSize: '1 porción', diet: 'omnivoro' });
    } else if (tab === 'recipes') {
      setForm({ name: '', ingredients: '', preparation: '', prepTimeMinutes: 20, calories: 350, imageUrl: '' });
    } else {
      setForm({ name: '', category: 'Pecho', imageUrl: '' });
    }
    setModalOpen(true);
  };

  const openEdit = (item: Food | Recipe | Exercise) => {
    setEditingId(item.id);
    setForm({ ...(item as unknown as Record<string, string | number>) });
    setModalOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', tab === 'exercises' ? 'ejercicios' : 'recipes');
      const res = await api.post<{ url: string }>('/api/admin/upload', fd);
      setForm((prev) => ({ ...prev, imageUrl: res.url }));
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const path = editingId ? `/api/admin/${tab}/${editingId}` : `/api/admin/${tab}`;
    if (editingId) {
      await api.put(path, form);
    } else {
      await api.post(path, form);
    }
    setModalOpen(false);
    loadData();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Seguro que querés eliminar este registro?')) return;
    await api.delete(`/api/admin/${tab}/${id}`);
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Panel de Administración</h1>
          <p className="text-sm text-zinc-400">Gestioná el catálogo de alimentos, recetas y ejercicios.</p>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-bold text-sm transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Nuevo registro
        </button>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex gap-2">
          {[
            { id: 'foods' as Tab, label: 'Alimentos', icon: Utensils },
            { id: 'recipes' as Tab, label: 'Recetas', icon: BookOpen },
            { id: 'exercises' as Tab, label: 'Ejercicios', icon: Dumbbell },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => {
                setTab(id);
                setQuery('');
              }}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold border inline-flex items-center gap-2 transition cursor-pointer ${
                tab === id
                  ? 'bg-violet-500/20 text-violet-200 border-violet-500/40'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm focus:border-violet-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-3xl bg-zinc-900/70 border border-zinc-800/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-900 border-b border-zinc-800 text-xs uppercase text-zinc-400">
              <tr>
                <th className="px-5 py-3.5">Nombre</th>
                <th className="px-5 py-3.5">Detalle</th>
                <th className="px-5 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {tab === 'foods' &&
                foods.map((f) => (
                  <tr key={f.id} className="hover:bg-zinc-800/30">
                    <td className="px-5 py-3.5 font-semibold text-white">{f.name}</td>
                    <td className="px-5 py-3.5 text-xs text-zinc-400">
                      {f.category} · {f.diet} · {f.calories} kcal (P {f.protein}g / C {f.carbs}g / G {f.fat}g)
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1">
                      <button onClick={() => openEdit(f)} className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(f.id)} className="p-2 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}

              {tab === 'recipes' &&
                recipes.map((r) => (
                  <tr key={r.id} className="hover:bg-zinc-800/30">
                    <td className="px-5 py-3.5 font-semibold text-white">{r.name}</td>
                    <td className="px-5 py-3.5 text-xs text-zinc-400">
                      {r.calories} kcal · {r.prepTimeMinutes} min · {r.ingredients.slice(0, 60)}...
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1">
                      <button onClick={() => openEdit(r)} className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(r.id)} className="p-2 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}

              {tab === 'exercises' &&
                exercises.map((ex) => (
                  <tr key={ex.id} className="hover:bg-zinc-800/30">
                    <td className="px-5 py-3.5 flex items-center gap-3 font-semibold text-white">
                      {ex.imageUrl && (
                        <img
                          src={resolveImageUrl(ex.imageUrl)}
                          alt={ex.name}
                          className="w-9 h-9 rounded-lg object-contain bg-white p-0.5"
                        />
                      )}
                      {ex.name}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-emerald-400 font-medium">{ex.category}</td>
                    <td className="px-5 py-3.5 text-right space-x-1">
                      <button onClick={() => openEdit(ex)} className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(ex.id)} className="p-2 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-3xl bg-zinc-900 border border-zinc-800 p-6 space-y-4 shadow-2xl max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white">
                {editingId ? 'Editar' : 'Nuevo'}{' '}
                {tab === 'foods' ? 'alimento' : tab === 'recipes' ? 'receta' : 'ejercicio'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Nombre</label>
              <input
                required
                value={String(form.name ?? '')}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
              />
            </div>

            {tab === 'foods' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1">Calorías</label>
                    <input type="number" required value={Number(form.calories ?? 0)} onChange={(e) => setForm({ ...form, calories: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1">Proteínas (g)</label>
                    <input type="number" required value={Number(form.protein ?? 0)} onChange={(e) => setForm({ ...form, protein: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1">Carbohidratos (g)</label>
                    <input type="number" required value={Number(form.carbs ?? 0)} onChange={(e) => setForm({ ...form, carbs: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1">Grasas (g)</label>
                    <input type="number" required value={Number(form.fat ?? 0)} onChange={(e) => setForm({ ...form, fat: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1">Categoría</label>
                    <input required value={String(form.category ?? '')} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1">Porción</label>
                    <input value={String(form.servingSize ?? '')} onChange={(e) => setForm({ ...form, servingSize: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1">Dieta</label>
                    <input value={String(form.diet ?? '')} onChange={(e) => setForm({ ...form, diet: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm" />
                  </div>
                </div>
              </>
            )}

            {tab === 'recipes' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1">Tiempo (min)</label>
                    <input type="number" required value={Number(form.prepTimeMinutes ?? 15)} onChange={(e) => setForm({ ...form, prepTimeMinutes: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1">Calorías</label>
                    <input type="number" required value={Number(form.calories ?? 300)} onChange={(e) => setForm({ ...form, calories: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Ingredientes (separados por coma)</label>
                  <textarea rows={2} required value={String(form.ingredients ?? '')} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Preparación</label>
                  <textarea rows={3} required value={String(form.preparation ?? '')} onChange={(e) => setForm({ ...form, preparation: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm" />
                </div>
              </>
            )}

            {tab === 'exercises' && (
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Grupo muscular / Categoría</label>
                <input required value={String(form.category ?? '')} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm" />
              </div>
            )}

            {(tab === 'recipes' || tab === 'exercises') && (
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Imagen (URL o subir archivo)</label>
                <div className="flex gap-2">
                  <input
                    value={String(form.imageUrl ?? '')}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="/uploads/... o https://..."
                    className="flex-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
                  />
                  <label className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-4 h-4" /> {uploading ? '...' : 'Subir'}
                    <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                  </label>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-bold text-sm transition cursor-pointer"
            >
              Guardar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
