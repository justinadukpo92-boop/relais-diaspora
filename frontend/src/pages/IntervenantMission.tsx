import { Link, useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  api, ApiError, getUser,
  MISSION_STATUS_LABELS, MISSION_STAGES, formatXof,
  type MissionDetail,
} from '../lib/api';
import ChatPanel from '../components/ChatPanel';
import PaymentSection from '../components/PaymentSection';
import ReviewForm from '../components/ReviewForm';
import CallPanel from '../components/CallPanel';

const NEXT_LABELS: Record<string, string> = {
  in_progress: 'Marquer en cours',
  proof_deposited: 'Déposer la preuve',
  in_route: 'Je suis en route',
  delivered: 'Marquer comme livré',
};

export default function IntervenantMission() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [mission, setMission] = useState<MissionDetail | null>(null);
  const [deliveryCode, setDeliveryCode] = useState<string | null>(null);
  const [proofNote, setProofNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [callOpen, setCallOpen] = useState(false);

  const load = () => {
    api<MissionDetail>(`/missions/${id}`)
      .then(setMission)
      .catch(() => setError('Mission introuvable.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400">Chargement…</div>;
  }
  if (!mission) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <p className="text-red-600">{error ?? 'Mission introuvable.'}</p>
        <Link to="/intervenant" className="text-teal-600 underline text-sm mt-4 inline-block">← Retour</Link>
      </div>
    );
  }

  const statusLabel = MISSION_STATUS_LABELS[mission.status] ?? mission.status;
  const doneStages = new Set((mission.steps ?? []).map((s) => s.status));
  const currentIdx = MISSION_STAGES.indexOf(mission.status as (typeof MISSION_STAGES)[number]);
  const nextStatus = currentIdx >= 0 && currentIdx < MISSION_STAGES.length - 1
    ? MISSION_STAGES[currentIdx + 1]
    : null;
  const isClosed = ['confirmed', 'closed', 'cancelled'].includes(mission.status);
  const canShowCode = mission.status === 'delivered' || mission.status === 'in_route';
  const canConfirmFunds = mission.payment?.status === 'awaiting_confirmation';

  const doStep = async () => {
    if (!nextStatus) return;
    setError(null); setNotice(null); setActing(true);
    try {
      const body: Record<string, unknown> = { status: nextStatus };
      if (nextStatus === 'proof_deposited' && proofNote.trim()) body.note = proofNote.trim();
      await api(`/missions/${mission.id}/steps`, { method: 'POST', body });
      setNotice(`Étape « ${MISSION_STATUS_LABELS[nextStatus]} » enregistrée.`);
      setProofNote('');
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur réseau.');
    } finally {
      setActing(false);
    }
  };

  const showCode = async () => {
    setError(null);
    try {
      const res = await api<{ code: string }>(`/missions/${mission.id}/delivery-code`);
      setDeliveryCode(res.code);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Code indisponible.');
    }
  };

  const confirmFunds = async () => {
    if (!mission.payment) return;
    setError(null); setNotice(null); setActing(true);
    try {
      await api(`/payments/${mission.payment.id}/confirm`, { method: 'POST', body: {} });
      setNotice('Réception des fonds confirmée — mission clôturée.');
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur réseau.');
    } finally {
      setActing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <div className="flex items-center p-4 bg-white border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="text-gray-600 flex items-center justify-center mr-2">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 className="text-xl font-bold text-gray-900">Détail de la mission</h1>
      </div>

      <div className="p-4 space-y-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start mb-2">
            <h2 className="font-bold text-lg text-gray-900">{mission.request?.title ?? `Mission #${mission.id}`}</h2>
            <span className="bg-teal-100 text-teal-800 text-xs px-2 py-1 rounded-full font-medium">{statusLabel}</span>
          </div>
          {mission.counterparty && (
            <p className="text-sm text-gray-500 mb-3">Client : {mission.counterparty.name} (masqué)</p>
          )}
          <div className="flex justify-between items-center border-t border-gray-100 pt-3 mt-3">
            <span className="text-sm text-gray-600">{mission.request?.type ?? ''}</span>
            <span className="font-bold text-teal-700">{formatXof(mission.payment?.amount_xof)}</span>
          </div>
        </div>

        {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
        {notice && <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{notice}</div>}

        <PaymentSection
          payment={mission.payment ?? null}
          amountXof={mission.payment?.amount_xof ?? 0}
          canInitiatePayment={false}
          onRefresh={load}
        />

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-700 mb-4">Avancement</h3>
          <div className="flex flex-col">
            {MISSION_STAGES.map((stage, idx) => {
              const done = doneStages.has(stage) || (currentIdx >= 0 && idx < currentIdx);
              const current = mission.status === stage;
              const isLast = idx === MISSION_STAGES.length - 1;
              return (
                <div className="flex" key={stage}>
                  <div className="flex flex-col items-center mr-4">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      done ? 'bg-teal-600 text-white' : 'border-2 border-teal-600 bg-white'
                    }`}>
                      {done ? <span className="material-symbols-outlined text-[14px]">check</span>
                        : current ? <div className="w-2 h-2 rounded-full bg-teal-600"></div> : null}
                    </div>
                    {!isLast && <div className={`w-0.5 h-8 ${done ? 'bg-teal-600' : 'bg-gray-200'}`}></div>}
                  </div>
                  <div className="pt-1">
                    <p className={`text-sm ${current ? 'font-bold text-teal-700' : done ? 'font-medium text-gray-900' : 'text-gray-400'}`}>
                      {MISSION_STATUS_LABELS[stage]}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {nextStatus === 'proof_deposited' && (
          <div className="border-2 border-dashed border-gray-300 bg-gray-50 rounded-xl p-6">
            <h3 className="font-bold text-gray-700 mb-2 text-center">Ajouter une preuve</h3>
            <textarea
              rows={2}
              placeholder="Note : photo du reçu, détail de la réalisation…"
              value={proofNote}
              onChange={(e) => setProofNote(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
            <p className="text-xs text-gray-400 mt-2 text-center">L'upload photo arrive avec le module preuves (back en cours).</p>
          </div>
        )}

        <div className="space-y-3 pt-4">
          {nextStatus && !isClosed && (
            <button
              onClick={doStep}
              disabled={acting}
              className="w-full bg-teal-700 text-white font-bold py-3 rounded-lg hover:bg-teal-800 transition-colors disabled:opacity-50"
            >
              {NEXT_LABELS[nextStatus] ?? 'Étape suivante'}
            </button>
          )}
          {canConfirmFunds && (
            <button
              onClick={confirmFunds}
              disabled={acting}
              className="w-full bg-green-700 text-white font-bold py-3 rounded-lg hover:bg-green-800 transition-colors disabled:opacity-50"
            >
              Confirmer la réception des fonds
            </button>
          )}
          {isClosed && (
            <p className="text-center text-sm text-green-700 font-medium">Mission clôturée ✅</p>
          )}
          <button
            onClick={() => setChatOpen(true)}
            className="w-full bg-white text-teal-700 border-2 border-teal-700 font-bold py-3 rounded-lg hover:bg-teal-50 transition-colors flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">chat</span> Ouvrir le chat
          </button>
          <button
            onClick={() => setCallOpen(true)}
            className="w-full bg-white text-teal-700 border-2 border-teal-700 font-bold py-3 rounded-lg hover:bg-teal-50 transition-colors flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">call</span> Appeler le client
          </button>
          <button className="w-full bg-white text-red-500 font-medium py-3 rounded-lg hover:bg-red-50 transition-colors">
            Signaler un problème
          </button>
        </div>

        {canShowCode && !deliveryCode && (
          <button
            onClick={showCode}
            className="w-full bg-gray-100 border border-gray-300 text-gray-800 font-semibold py-3 rounded-lg hover:bg-gray-200"
          >
            Afficher le code de remise client
          </button>
        )}
        {deliveryCode && (
          <div className="bg-gray-900 text-white p-6 rounded-xl text-center">
            <p className="text-sm text-gray-400 mb-2">Code de remise — communiquez-le au client</p>
            <p className="text-4xl font-mono font-bold tracking-[0.4em]">{deliveryCode}</p>
          </div>
        )}

        {(mission.status === 'confirmed' || mission.status === 'closed') && (
          <ReviewForm
            missionId={mission.id}
            existing={(mission.reviews ?? []).filter((r) => r.author_id === getUser()?.id)}
            onDone={load}
          />
        )}
      </div>

      {chatOpen && <ChatPanel missionId={mission.id} onClose={() => setChatOpen(false)} />}
      {callOpen && <CallPanel missionId={mission.id} onClose={() => setCallOpen(false)} />}
    </div>
  );
}
