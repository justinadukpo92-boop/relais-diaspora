import { Link, useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  api, ApiError, getUser,
  MISSION_STATUS_LABELS, MISSION_STAGES,
  type MissionDetail,
} from '../lib/api';
import ChatPanel from '../components/ChatPanel';
import PaymentSection from '../components/PaymentSection';
import ReviewForm from '../components/ReviewForm';
import CallPanel from '../components/CallPanel';

const STAGE_LABELS: Record<string, string> = {
  assigned: 'Mission assignée',
  in_progress: 'Mission en cours',
  proof_deposited: 'Preuve déposée',
  in_route: 'Intervenant en route',
  delivered: 'Livraison effectuée',
};

export default function MissionTracking() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [mission, setMission] = useState<MissionDetail | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [callOpen, setCallOpen] = useState(false);

  const load = () => {
    api<MissionDetail>(`/missions/${id}`)
      .then(setMission)
      .catch(() => setError('Mission introuvable ou accès refusé.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const doneStages = new Set((mission?.steps ?? []).map((s) => s.status));
  const currentIdx = MISSION_STAGES.indexOf(mission?.status as (typeof MISSION_STAGES)[number]);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mission?.payment) return;
    setError(null);
    setNotice(null);
    setConfirming(true);
    try {
      await api(`/payments/${mission.payment.id}/confirm`, {
        method: 'POST',
        body: { code },
      });
      setNotice('Remise confirmée — merci !');
      setCode('');
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur réseau.');
    } finally {
      setConfirming(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400">Chargement…</div>;
  }
  if (!mission) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <p className="text-red-600">{error ?? 'Mission introuvable.'}</p>
        <Link to="/home" className="text-teal-600 underline text-sm mt-4 inline-block">← Retour</Link>
      </div>
    );
  }

  const statusLabel = MISSION_STATUS_LABELS[mission.status] ?? mission.status;
  const canConfirm = mission.status === 'delivered' && mission.payment?.status === 'escrowed';

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <div className="flex items-center p-4 bg-white border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="text-gray-600 flex items-center justify-center mr-2">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 className="text-xl font-bold text-gray-900">Suivi de mission</h1>
      </div>

      <div className="p-4 space-y-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start mb-2">
            <h2 className="font-bold text-lg text-gray-900">{mission.request?.title ?? `Mission #${mission.id}`}</h2>
            <span className="bg-teal-100 text-teal-800 text-xs px-2 py-1 rounded-full font-medium">{statusLabel}</span>
          </div>
          {mission.counterparty && (
            <p className="text-sm text-gray-500">
              {mission.counterparty.name}
              {mission.counterparty.rating_avg != null && ` ★ ${mission.counterparty.rating_avg.toFixed(1)}`}
              {' '}({mission.counterparty.missions_completed} missions)
            </p>
          )}
        </div>

        {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
        {notice && <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{notice}</div>}

        <PaymentSection
          missionId={mission.id}
          payment={mission.payment ?? null}
          amountXof={mission.payment?.amount_xof ?? mission.offer?.price_xof ?? 0}
          onRefresh={load}
        />

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-700 mb-4">Avancement</h3>
          <div className="flex flex-col">
            {MISSION_STAGES.map((stage, idx) => {
              const done = doneStages.has(stage) || (currentIdx >= 0 && idx < currentIdx);
              const current = mission.status === stage || (currentIdx === idx);
              const isLast = idx === MISSION_STAGES.length - 1;
              return (
                <div className="flex" key={stage}>
                  <div className="flex flex-col items-center mr-4">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      done ? 'bg-teal-600 text-white' : 'border-2 border-teal-600 bg-white'
                    }`}>
                      {done ? (
                        <span className="material-symbols-outlined text-[14px]">check</span>
                      ) : current ? (
                        <div className="w-2 h-2 rounded-full bg-teal-600"></div>
                      ) : null}
                    </div>
                    {!isLast && <div className={`w-0.5 h-10 ${done ? 'bg-teal-600' : 'bg-gray-200'}`}></div>}
                  </div>
                  <div className="pt-1">
                    <p className={`text-sm ${current ? 'font-bold text-teal-700' : done ? 'font-medium text-gray-900' : 'text-gray-400'}`}>
                      {STAGE_LABELS[stage]}
                    </p>
                  </div>
                </div>
              );
            })}
            {(mission.status === 'confirmed' || mission.status === 'closed') && (
              <p className="text-sm font-medium text-green-700 mt-2">Mission terminée ✅</p>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => setChatOpen(true)}
            className="w-full bg-teal-700 text-white font-bold py-3 rounded-lg hover:bg-teal-800 transition-colors flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">chat</span> Ouvrir le chat
          </button>
          <button
            onClick={() => setCallOpen(true)}
            className="w-full bg-white text-teal-700 border-2 border-teal-700 font-bold py-3 rounded-lg hover:bg-teal-50 transition-colors flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">call</span> Appeler l'intervenant
          </button>
        </div>

        {(mission.status === 'confirmed' || mission.status === 'closed') && (
          <ReviewForm
            missionId={mission.id}
            existing={(mission.reviews ?? []).filter((r) => r.author_id === getUser()?.id)}
            onDone={load}
          />
        )}

        {canConfirm && (
          <form onSubmit={handleConfirm} className="bg-gray-100 p-4 rounded-xl border border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-2">Code de remise à 6 chiffres</label>
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="••••••"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-center tracking-widest text-lg font-bold"
              />
              <button
                type="submit"
                disabled={confirming || code.length !== 6}
                className="bg-teal-700 text-white font-bold px-5 rounded-lg hover:bg-teal-800 disabled:opacity-50"
              >
                {confirming ? '…' : 'Confirmer'}
              </button>
            </div>
          </form>
        )}
      </div>

      {chatOpen && <ChatPanel missionId={mission.id} onClose={() => setChatOpen(false)} />}
      {callOpen && <CallPanel missionId={mission.id} onClose={() => setCallOpen(false)} />}
    </div>
  );
}
