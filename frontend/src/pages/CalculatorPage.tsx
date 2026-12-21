import React, { useState } from 'react';
import { Calculator, CheckCircle2, Flame } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { BmiResponse } from '../types';

export function CalculatorPage() {
  const { user, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    gender: user?.gender || 'masculino',
    heightCm: user?.heightCm || 175,
    weightKg: user?.weightKg || 70,
    age: user?.age || 25,
    activityLevel: user?.activityLevel || 'moderado',
    healthGoal: user?.healthGoal || 'mantener',
    saveToProfile: true,
  });
  const [result, setResult] = useState<BmiResponse | null>(null);
  const [savedMsg, setSavedMsg] = useState(false);

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(false);
    const res = await api.post<BmiResponse>('/api/nutrition/calculate', form);
    setResult(res);
    if (form.saveToProfile) {
      await refreshProfile();
      setSavedMsg(true);
    }
  };

  const bmiPosition = result ? Math.min(100, Math.max(0, ((result.bmi - 15) / 25) * 100)) : 50;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Calculadora de IMC y Macronutrientes</h1>
        <p className="text-sm text-zinc-400">
          Calculá tu índice de masa corporal, metabolismo basal (BMR) y calorías recomendadas.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleCalculate}
          className="lg:col-span-6 rounded-3xl bg-zinc-900/70 border border-zinc-800/80 p-6 space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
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
                min={12}
                max={120}
                value={form.age}
                onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Altura (cm)</label>
              <input
                type="number"
                step="0.5"
                value={form.heightCm}
                onChange={(e) => setForm({ ...form, heightCm: Number(e.target.value) })}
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
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Nivel de actividad</label>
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
          </div>

          <label className="flex items-center gap-2.5 text-sm text-zinc-300 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={form.saveToProfile}
              onChange={(e) => setForm({ ...form, saveToProfile: e.target.checked })}
              className="rounded accent-emerald-500 w-4 h-4"
            />
            Actualizar estos datos automáticamente en mi perfil
          </label>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Calculator className="w-4 h-4" /> Calcular resultados
          </button>
        </form>

        <div className="lg:col-span-6 rounded-3xl bg-zinc-900/70 border border-zinc-800/80 p-6 flex flex-col justify-between">
          {result ? (
            <div className="space-y-6">
              {savedMsg && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Datos actualizados en tu perfil y metas diarias recalculadas.
                </div>
              )}

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Tu IMC</p>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="text-5xl font-extrabold text-white">{result.bmi}</span>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 text-xs font-bold">
                    {result.classification}
                  </span>
                </div>

                {/* BMI Visual Scale */}
                <div className="mt-5">
                  <div className="h-3 rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 via-60% to-rose-500 relative">
                    <div
                      className="w-4 h-4 rounded-full bg-white border-2 border-zinc-950 shadow-md absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all"
                      style={{ left: `${bmiPosition}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-zinc-500 mt-1.5">
                    <span>Bajo peso</span>
                    <span>Normal</span>
                    <span>Sobrepeso</span>
                    <span>Obesidad</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-800">
                <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
                  <p className="text-xs text-zinc-400">Metabolismo Basal (BMR)</p>
                  <p className="text-2xl font-extrabold text-white mt-1">{result.bmr} kcal</p>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
                  <p className="text-xs text-emerald-300 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" /> Meta diaria sugerida
                  </p>
                  <p className="text-2xl font-extrabold text-white mt-1">{result.dailyTargets.calories} kcal</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800">
                  <p className="text-[11px] text-zinc-400">Proteínas</p>
                  <p className="text-lg font-bold text-emerald-400">{result.dailyTargets.protein}g</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800">
                  <p className="text-[11px] text-zinc-400">Carbohidratos</p>
                  <p className="text-lg font-bold text-sky-400">{result.dailyTargets.carbs}g</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800">
                  <p className="text-[11px] text-zinc-400">Grasas</p>
                  <p className="text-lg font-bold text-amber-400">{result.dailyTargets.fat}g</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 text-zinc-500">
              <Calculator className="w-10 h-10 mb-3 text-zinc-700" />
              <p className="text-sm">Completá tus medidas y presioná <strong className="text-zinc-300">Calcular resultados</strong>.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
