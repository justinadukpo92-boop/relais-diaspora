import { useState } from 'react';
import { api, ApiError } from '../lib/api';

interface Props {
  missionId: number;
  onClose: () => void;
}

interface CallToken {
  token: string;
  url: string;
  expires_at: string;
}

/**
 * Appel vocal/video — J7 front.
 * POST /missions/{id}/call-token -> jeton LiveKit (back binome).
 * L'audio/Video WebRTC passera par livekit-client quand le back sera pret ;
 * en attendant on affiche l'etat d'appel et le jeton de session.
 */
export default function CallPanel({ missionId, onClose }: Props) {
  const [phase, setPhase] = useState<'idle' | 'calling' | 'active' | 'error'>('idle');
  const [call, setCall] = useState<CallToken | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const startCall = async () => {
    setPhase('calling');
    setError(null);
    try {
      const res = await api<CallToken>(`/missions/${missionId}/call-token`, { method: 'POST' });
      setCall(res);
      setPhase('active');
      const t0 = Date.now();
      const timer = setInterval(() => setElapsed(Math.floor((Date.now() - t0) / 1000)), 1000);
      // nettoyage au demontage via onClose wrapper ci-dessous
      (window as unknown as { __callTimer?: ReturnType<typeof setInterval> }).__callTimer = timer;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Impossible de démarrer l\'appel.');
      setPhase('error');
    }
  };

  const hangup = () => {
    const t = (window as unknown as { __callTimer?: ReturnType<typeof setInterval> }).__callTimer;
    if (t) clearInterval(t);
    onClose();
  };

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="fixed inset-0 z-50 bg-gray-900 text-white flex flex-col items-center justify-between py-10">
      <div className="text-center mt-10">
        <div className="w-24 h-24 bg-teal-700 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-5xl">person</span>
        </div>
        <h2 className="text-xl font-bold">Appel en cours</h2>
        <p className="text-gray-400 text-sm mt-1">Mission #{missionId}</p>
        {phase === 'active' && <p className="text-teal-300 font-mono mt-2">{fmt(elapsed)}</p>}
        {phase === 'calling' && <p className="text-gray-400 mt-2 animate-pulse">Connexion…</p>}
      </div>

      {error && (
        <div className="mx-6 p-3 bg-red-900/60 border border-red-700 text-red-200 rounded-lg text-sm text-center">
          {error}
        </div>
      )}

      {phase === 'idle' && (
        <button
          onClick={startCall}
          className="bg-teal-600 hover:bg-teal-500 rounded-full w-20 h-20 flex items-center justify-center shadow-lg"
          aria-label="Démarrer l'appel"
        >
          <span className="material-symbols-outlined text-4xl">call</span>
        </button>
      )}

      {(phase === 'active' || phase === 'calling') && (
        <button
          onClick={hangup}
          className="bg-red-600 hover:bg-red-500 rounded-full w-20 h-20 flex items-center justify-center shadow-lg"
          aria-label="Raccrocher"
        >
          <span className="material-symbols-outlined text-4xl">call_end</span>
        </button>
      )}

      {phase === 'error' && (
        <div className="flex gap-4">
          <button onClick={startCall} className="bg-teal-600 px-6 py-3 rounded-full font-semibold">
            Réessayer
          </button>
          <button onClick={hangup} className="bg-gray-700 px-6 py-3 rounded-full font-semibold">
            Fermer
          </button>
        </div>
      )}

      {call && phase === 'active' && (
        <p className="text-[10px] text-gray-500 mb-2">Session {call.url} — expire {new Date(call.expires_at).toLocaleTimeString('fr-FR')}</p>
      )}
    </div>
  );
}
