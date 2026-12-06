import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  api, getUser, clearSession, ApiError,
  type Alert, type Dispute, type AdminIntervenant,
} from '../lib/api';

export default function ResponsableDashboard() {
  const navigate = useNavigate();
  const user = getUser();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [intervenants, setIntervenants] = useState<AdminIntervenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    Promise.allSettled([
      api<Alert[]>('/admin/alerts?status=open'),
      api<Dispute[]>('/admin/disputes'),
      api<AdminIntervenant[]>('/admin/intervenants'),
    ]).then(([a, d, i]) => {
      if (a.status === 'fulfilled') setAlerts(a.value);
      if (d.status === 'fulfilled') setDisputes(d.value);
      if (i.status === 'fulfilled') setIntervenants(i.value.filter((x) => !x.validated_at));
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user || (user.role !== 'responsable' && user.role !== 'admin')) {
      navigate('/');
      return;
    }
    load();
  }, [navigate, user]);

  const handleAlert = async (id: number) => {
    try {
      await api(`/admin/alerts/${id}/handle`, { method: 'POST' });
      setAlerts((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur réseau.');
    }
  };

  const decideIntervenant = async (id: number, decision: 'validate' | 'reject') => {
    try {
      await api(`/admin/intervenants/${id}/validate`, { method: 'POST', body: { decision } });
      setIntervenants((prev) => prev.filter((x) => x.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur réseau.');
    }
  };

  const logout = () => {
    api('/auth/logout', { method: 'POST' }).catch(() => {});
    clearSession();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <div className="flex items-center p-4 bg-white border-b border-gray-100">
        <div className="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center mr-3 text-teal-700">
          <span className="material-symbols-outlined text-[20px]">security</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900">Espace Responsable</h1>
      </div>

      <div className="p-4 space-y-6">
        <div className="flex gap-3">
          <div className="flex-1 bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
            <p className="text-xs text-gray-500 mb-1">Alertes</p>
            <p className="text-2xl font-bold text-red-500">{alerts.length}</p>
          </div>
          <div className="flex-1 bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
            <p className="text-xs text-gray-500 mb-1">Litiges</p>
            <p className="text-2xl font-bold text-orange-500">{disputes.length}</p>
          </div>
          <div className="flex-1 bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
            <p className="text-xs text-gray-500 mb-1">À valider</p>
            <p className="text-2xl font-bold text-teal-600">{intervenants.length}</p>
          </div>
        </div>

        {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
        {loading && <p className="text-sm text-gray-400">Chargement…</p>}

        {/* Alertes de detection anti-contact */}
        <div>
          <h2 className="font-semibold text-gray-700 mb-3">Alertes récentes</h2>
          {!loading && alerts.length === 0 && (
            <p className="text-sm text-gray-400">Aucune alerte ouverte.</p>
          )}
          {alerts.map((a) => (
            <div key={a.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-3">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-bold text-sm text-gray-900">{a.reason || 'Contact détecté'}</h3>
                <span className="bg-red-100 text-red-700 text-[10px] px-2 py-1 rounded-full font-bold">Nouveau</span>
              </div>
              <p className="text-xs text-gray-500">
                {a.mission_id ? `Mission #${a.mission_id}` : 'Hors mission'} · user #{a.user_id}
              </p>
              {a.snippet && (
                <p className="text-xs text-gray-400 mt-1 italic">« {a.snippet} »</p>
              )}
              <button
                onClick={() => handleAlert(a.id)}
                className="mt-3 text-xs font-semibold text-teal-700 border border-teal-600 px-3 py-1.5 rounded-lg hover:bg-teal-50"
              >
                Marquer comme traitée
              </button>
            </div>
          ))}
        </div>

        {/* Litiges */}
        {disputes.length > 0 && (
          <div>
            <h2 className="font-semibold text-gray-700 mb-3">Litiges</h2>
            {disputes.map((d) => (
              <div key={d.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-3">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-sm text-gray-900">Litige #{d.id}</h3>
                  <span className="bg-orange-100 text-orange-700 text-[10px] px-2 py-1 rounded-full font-bold">
                    {d.decision ? 'Décidé' : 'En attente'}
                  </span>
                </div>
                <p className="text-xs text-gray-500">Paiement #{d.payment_id} · {d.reason}</p>
              </div>
            ))}
          </div>
        )}

        {/* Validation intervenants */}
        <div>
          <h2 className="font-semibold text-gray-700 mb-3">Intervenants à valider</h2>
          {!loading && intervenants.length === 0 && (
            <p className="text-sm text-gray-400">Aucun intervenant en attente.</p>
          )}
          {intervenants.map((i) => (
            <div key={i.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-3">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-sm text-gray-900">{i.name}</h3>
                  {i.doc_ref && <p className="text-xs text-gray-500">Doc : {i.doc_ref}</p>}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => decideIntervenant(i.id, 'validate')}
                    className="text-xs font-semibold bg-teal-700 text-white px-3 py-1.5 rounded-lg hover:bg-teal-800"
                  >
                    Valider
                  </button>
                  <button
                    onClick={() => decideIntervenant(i.id, 'reject')}
                    className="text-xs font-semibold bg-white text-red-600 border border-red-300 px-3 py-1.5 rounded-lg hover:bg-red-50"
                  >
                    Rejeter
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button onClick={logout} className="block text-center text-sm text-gray-500 underline mt-4">
          (Déconnexion)
        </button>
      </div>
    </div>
  );
}
