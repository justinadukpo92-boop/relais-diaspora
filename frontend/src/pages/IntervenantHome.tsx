import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import BottomNavigation from '../components/BottomNavigation';
import {
  api, getUser,
  REQUEST_TYPE_LABELS, MISSION_STATUS_LABELS,
  type ServiceRequest, type Mission,
} from '../lib/api';

interface OfferForm {
  requestId: number;
  price: string;
  delay: string;
  message: string;
}

export default function IntervenantHome() {
  const navigate = useNavigate();
  const user = getUser();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [offerForm, setOfferForm] = useState<OfferForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const load = () => {
    Promise.all([
      api<ServiceRequest[]>('/requests'),
      api<Mission[]>('/missions'),
    ])
      .then(([reqs, misses]) => {
        setRequests(reqs);
        setMissions(misses);
      })
      .catch(() => setError('Erreur de chargement.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    load();
  }, [navigate, user]);

  const submitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerForm) return;
    setSending(true);
    setError(null);
    try {
      await api(`/requests/${offerForm.requestId}/offers`, {
        method: 'POST',
        body: {
          price_xof: parseInt(offerForm.price, 10) || 0,
          delay_hours: parseInt(offerForm.delay, 10) || 1,
          message: offerForm.message || null,
        },
      });
      setOfferForm(null);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur réseau.');
    } finally {
      setSending(false);
    }
  };

  const validated = !!user; // le statut validé vient de /auth/me via user.status ou profil
  const available = requests.filter((r) => r.status === 'published');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50 to-emerald-50 pb-24 relative">
      <header className="bg-gradient-to-r from-teal-600 via-emerald-600 to-green-600 text-white p-6 shadow-lg flex justify-between items-center">
        <h1 className="text-2xl font-bold">Bonjour, {user?.name?.split(' ')[0] ?? ''}</h1>
        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white">
          <span className="material-symbols-outlined">notifications</span>
        </div>
      </header>

      <div className="p-4">
        <div className="bg-white p-4 rounded-2xl shadow-lg border border-white/50 flex items-center gap-3 mb-6">
          <span className="material-symbols-outlined text-teal-600 text-2xl">verified</span>
          <span className="text-sm font-medium text-gray-700">
            {user?.status === 'active' ? 'Compte validé' : 'Compte en attente de validation'}
          </span>
        </div>

        {error && <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm mb-4 flex items-center gap-3"><span className="material-symbols-outlined text-red-600">error</span>{error}</div>}

        <h2 className="font-semibold text-gray-700 mb-4 text-lg">Missions disponibles</h2>

        {loading && (
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-white/50 text-center">
            <span className="material-symbols-outlined text-4xl text-teal-600 animate-spin">refresh</span>
            <p className="text-sm text-gray-500 mt-3">Chargement…</p>
          </div>
        )}
        {!loading && available.length === 0 && (
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-white/50 text-center">
            <span className="material-symbols-outlined text-6xl text-gray-300">assignment_late</span>
            <p className="text-sm text-gray-500 mt-3">Aucune demande publiée pour le moment.</p>
          </div>
        )}

        {available.map((req) => (
          <div key={req.id} className="bg-white p-5 rounded-2xl shadow-lg border border-white/50 mb-4 hover:shadow-xl transition">
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-bold text-gray-900 text-lg">{req.title}</h3>
              <span className="font-bold text-teal-700 text-lg">{req.budget_xof.toLocaleString('fr-FR')} FCFA</span>
            </div>
            <div className="flex items-center justify-between text-sm text-gray-500 mb-1 gap-1">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">location_on</span>
                {req.location ?? '—'}
              </span>
              <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">{REQUEST_TYPE_LABELS[req.type]}</span>
            </div>
            <p className="text-xs text-gray-400 mb-4">{req.description.slice(0, 80)}{req.description.length > 80 ? '…' : ''}</p>

            {offerForm?.requestId === req.id ? (
              <form onSubmit={submitOffer} className="space-y-3 border-t border-gray-100 pt-3">
                <input
                  type="number" min={0} required
                  placeholder="Votre prix (FCFA)"
                  value={offerForm.price}
                  onChange={(e) => setOfferForm({ ...offerForm, price: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <input
                  type="number" min={1} required
                  placeholder="Délai estimé (heures)"
                  value={offerForm.delay}
                  onChange={(e) => setOfferForm({ ...offerForm, delay: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <input
                  type="text"
                  placeholder="Message (optionnel)"
                  value={offerForm.message}
                  onChange={(e) => setOfferForm({ ...offerForm, message: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <div className="flex gap-2">
                  <button type="submit" disabled={sending} className="flex-1 bg-teal-700 text-white font-semibold py-2 rounded-lg disabled:opacity-50">
                    {sending ? 'Envoi…' : 'Envoyer l\'offre'}
                  </button>
                  <button type="button" onClick={() => setOfferForm(null)} className="px-4 border border-gray-300 rounded-lg text-sm">
                    Annuler
                  </button>
                </div>
              </form>
            ) : (
              <button
                onClick={() => validated && setOfferForm({ requestId: req.id, price: '', delay: '24', message: '' })}
                disabled={!validated}
                className="block w-full text-center border-2 border-teal-600 text-teal-700 font-semibold py-2 rounded-lg hover:bg-teal-50 transition-colors disabled:opacity-40"
              >
                Proposer une offre
              </button>
            )}
          </div>
        ))}

        {missions.length > 0 && (
          <>
            <h2 className="font-semibold text-gray-700 mb-4 mt-8 text-lg">Mes missions</h2>
            {missions.map((m) => (
              <Link key={m.id} to={`/intervenant-mission/${m.id}`} className="block bg-white p-5 rounded-2xl shadow-lg border border-white/50 mb-3 hover:shadow-xl transition hover:scale-[1.02]">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-gray-900 text-lg">{m.request?.title ?? `Mission #${m.id}`}</h3>
                  <span className="bg-teal-100 text-teal-800 text-xs px-3 py-1.5 rounded-full font-semibold">
                    {MISSION_STATUS_LABELS[m.status] ?? m.status}
                  </span>
                </div>
              </Link>
            ))}
          </>
        )}
      </div>

      <BottomNavigation role="intervenant" active="home" />
    </div>
  );
}
