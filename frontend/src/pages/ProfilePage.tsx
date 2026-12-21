import React, { useState } from 'react';
import { Camera, CheckCircle2, Crown, Save } from 'lucide-react';
import { api, resolveImageUrl } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { UserProfile } from '../types';

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    gender: user?.gender || 'masculino',
    age: user?.age || 25,
    weightKg: user?.weightKg || 70,
    heightCm: user?.heightCm || 175,
    activityLevel: user?.activityLevel || 'moderado',
    healthGoal: user?.healthGoal || 'mantener',
    dietPreference: user?.dietPreference || 'omnivoro',
    dietaryRestrictions: user?.dietaryRestrictions || '',
    additionalInfo: user?.additionalInfo || '',
  });
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const updated = await api.put<UserProfile>('/api/profile', form);
    setUser(updated);
    setSaved(true);
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const updated = await api.post<UserProfile>('/api/profile/avatar', fd);
      setUser(updated);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Mi Perfil</h1>
        <p className="text-sm text-zinc-400">Personalizá tus datos biométricos y preferencias alimentarias.</p>
      </div>

      {/* Header Card */}
      <div className="rounded-3xl bg-zinc-900/70 border border-zinc-800/80 p-6 flex flex-col sm:flex-row items-center gap-6">
        <div className="relative">
          {user?.avatarUrl ? (
            <img
              src={resolveImageUrl(user.avatarUrl)}
              alt={user.firstName}
              className="w-24 h-24 rounded-full object-cover border-2 border-emerald-500/40"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-3xl font-extrabold">
              {user?.firstName?.[0]?.toUpperCase()}
            </div>
          )}
          <label className="absolute bottom-0 right-0 p-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 cursor-pointer shadow-lg">
            <Camera className="w-4 h-4" />
            <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
          </label>
        </div>

        <div className="text-center sm:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h2 className="text-xl font-extrabold text-white">
              {user?.firstName} {user?.lastName}
            </h2>
            {user?.isPremium && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold">
                <Crown className="w-3 h-3" /> FitCal Pro
              </span>
            )}
          </div>
          <p className="text-sm text-zinc-400">{user?.email}</p>
          {uploading && <p className="text-xs text-emerald-400 mt-1">Subiendo nueva foto...</p>}
        </div>

        <div className="px-5 py-3 rounded-2xl bg-zinc-950 border border-zinc-800 text-center">
          <p className="text-xs text-zinc-400">IMC Actual</p>
          <p className="text-2xl font-extrabold text-emerald-400">{user?.bmi || '--'}</p>
          <p className="text-[11px] text-zinc-400">{user?.bmiClassification}</p>
        </div>
      </div>

      {/* Edit Form */}
      <form onSubmit={handleSave} className="rounded-3xl bg-zinc-900/70 border border-zinc-800/80 p-6 space-y-5">
        {saved && (
          <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Perfil guardado correctamente.
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Nombre</label>
            <input
              required
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Apellido</label>
            <input
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Sexo</label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            >
              <option value="masculino">Masculino</option>
              <option value="femenino">Femenino</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Edad</label>
            <input
              type="number"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Peso (kg)</label>
            <input
              type="number"
              step="0.5"
              value={form.weightKg}
              onChange={(e) => setForm({ ...form, weightKg: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Altura (cm)</label>
            <input
              type="number"
              value={form.heightCm}
              onChange={(e) => setForm({ ...form, heightCm: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Actividad</label>
            <select
              value={form.activityLevel}
              onChange={(e) => setForm({ ...form, activityLevel: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            >
              <option value="sedentario">Sedentario</option>
              <option value="ligero">Ligero</option>
              <option value="moderado">Moderado</option>
              <option value="activo">Activo</option>
              <option value="muy-activo">Muy activo</option>
              <option value="extremadamente-activo">Extremadamente activo</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Objetivo</label>
            <select
              value={form.healthGoal}
              onChange={(e) => setForm({ ...form, healthGoal: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            >
              <option value="perder">Bajar grasa (-15%)</option>
              <option value="agresivo">Déficit fuerte (-30%)</option>
              <option value="mantener">Mantener peso</option>
              <option value="ganar">Ganar masa (+15%)</option>
              <option value="ganar-agresivo">Volumen fuerte (+30%)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Dieta</label>
            <select
              value={form.dietPreference}
              onChange={(e) => setForm({ ...form, dietPreference: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            >
              <option value="omnivoro">Omnívoro</option>
              <option value="vegetariano">Vegetariano</option>
              <option value="vegano">Vegano</option>
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Restricciones alimentarias
            </label>
            <input
              value={form.dietaryRestrictions}
              onChange={(e) => setForm({ ...form, dietaryRestrictions: e.target.value })}
              placeholder="Ej: Sin TACC, sin lactosa..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Información adicional
            </label>
            <input
              value={form.additionalInfo}
              onChange={(e) => setForm({ ...form, additionalInfo: e.target.value })}
              placeholder="Notas personales"
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition cursor-pointer"
        >
          <Save className="w-4 h-4" /> Guardar cambios
        </button>
      </form>
    </div>
  );
}
