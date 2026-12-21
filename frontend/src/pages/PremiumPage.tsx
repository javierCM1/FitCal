import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, CheckCircle2, CreditCard, Crown, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { CheckoutPreferenceResponse, UserProfile } from '../types';

export function PremiumPage() {
  const { user, setUser } = useAuth();
  const [searchParams] = useSearchParams();
  const [pref, setPref] = useState<CheckoutPreferenceResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const status = searchParams.get('status');
    const paymentId = searchParams.get('collection_id') || searchParams.get('payment_id');
    if (status === 'approved' && paymentId) {
      api
        .post<UserProfile>('/api/payments/premium/confirm', { paymentId, demoApprove: false })
        .then((updated) => {
          setUser(updated);
          setStatusMsg('¡Pago verificado! Tu cuenta FitCal Pro ya está activa.');
        })
        .catch((err) => setStatusMsg(err.message));
    } else if (status === 'failure') {
      setStatusMsg('El pago fue rechazado o cancelado. Podés intentarlo nuevamente.');
    }
  }, [searchParams, setUser]);

  const startCheckout = async () => {
    setLoading(true);
    setStatusMsg('');
    try {
      const response = await api.post<CheckoutPreferenceResponse>('/api/payments/premium/preference');
      setPref(response);
      if (!response.demoMode && response.initPoint) {
        window.location.href = response.initPoint;
      }
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Error al iniciar pago');
    } finally {
      setLoading(false);
    }
  };

  const confirmDemoUpgrade = async () => {
    setLoading(true);
    try {
      const updated = await api.post<UserProfile>('/api/payments/premium/confirm', {
        paymentId: 'DEMO',
        demoApprove: true,
      });
      setUser(updated);
      setPref(null);
      setStatusMsg('¡FitCal Pro activado en modo demo!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold mb-4">
          <Crown className="w-3.5 h-3.5" /> FitCal Pro
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Llevá tu entrenamiento al siguiente nivel</h1>
        <p className="text-sm text-zinc-400 mt-2">
          Desbloqueá rutinas avanzadas prearmadas y beneficios exclusivos con un único pago.
        </p>
      </div>

      {statusMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm text-center font-medium">
          {statusMsg}
        </div>
      )}

      <div className="rounded-3xl bg-gradient-to-b from-amber-500/10 via-zinc-900 to-zinc-900 border border-amber-500/30 p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-zinc-800">
          <div>
            <h2 className="text-xl font-extrabold text-white">Suscripción FitCal Pro</h2>
            <p className="text-xs text-zinc-400 mt-1">Pago seguro mediante Mercado Pago</p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-3xl font-extrabold text-white">$4.990</p>
            <p className="text-xs text-zinc-400">ARS · Pago único</p>
          </div>
        </div>

        <ul className="my-6 space-y-3 text-sm text-zinc-200">
          {[
            'Acceso inmediato a rutinas avanzadas: Torso Pierna y Pecho y Bíceps',
            'Insignia FitCal Pro visible en tu perfil',
            'Seguimiento nutricional y de rutinas sin límites',
            'Verificación segura de pagos con SDK oficial de Mercado Pago',
          ].map((item) => (
            <li key={item} className="flex items-start gap-3">
              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {user?.isPremium ? (
          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center justify-center gap-2 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5" /> ¡Ya sos miembro FitCal Pro!
          </div>
        ) : pref?.demoMode ? (
          <div className="space-y-3 p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
            <p className="text-xs text-zinc-400">{pref.message}</p>
            <button
              onClick={confirmDemoUpgrade}
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Simular pago aprobado y activar Pro
            </button>
          </div>
        ) : (
          <button
            onClick={startCheckout}
            disabled={loading}
            className="w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            {loading ? 'Preparando checkout...' : 'Pagar con Mercado Pago'}
          </button>
        )}
      </div>
    </div>
  );
}
