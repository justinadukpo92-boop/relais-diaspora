import { Link, useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  api, ApiError, getUser,
  REQUEST_TYPE_LABELS, REQUEST_STATUS_LABELS, formatXof,
  type ServiceRequest, type Offer, type Mission,
} from '../lib/api';

type OfferWithUser = Offer & { intervenant?: { id: number; name: string } | null };

const OFFER_STATUS_LABELS: Record<string, string> = {
  pending: 'En attente',
  accepted: 'Acceptée',
  rejected: 'Refusée',
};

/**
 * Détail d'une demande côté client — J5 front.
 * Liste les offres reçues et permet d'accepter (crée la mission + séquestre)
 * ou de refuser. Endpoint : GET /requests/{id}, GET /requests/{id}/offers,
 * POST /offers/{id}/accept|reject.
 */
export default function RequestDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [offers, setOffers] = useState<OfferWithUser[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<number | null>(null);

  const load = () => {
    Promise.all([
      api<ServiceRequest>(`/requests/${id}`),
      api<OfferWithUser[]>(`/requests/${id}/offers`),
    ])
      .then(([req, offs]) => {
        setRequest(req);
        setOffers(offs);
      })
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : 'Demande introuvable ou accès refusé.'),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const respond = async (offerId: number, action: 'accept' | 'reject') => {
    setError(null);
    setNotice(null);
    setActing(offerId);
    try {
      if (action === 'accept') {
        const mission = await api<Mission>(`/offers/${offerId}/accept`, { method: 'POST' });
        navigate(`/mission/${mission.id}`);
        return;
      }
      await api(`/offers/${offerId}/reject`, { method: 'POST' });
      setNotice('Offre refusée.');
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur réseau.');
    } finally {
      setActing(null);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400">Chargement…</div>;
  }
  if (!request) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <p className="text-red-600">{error ?? 'Demande introuvable.'}</p>
        <Link to="/home" className="text-teal-600 underline text-sm mt-4 inline-block">← Retour</Link>
      </div>
    );
  }

  const pendingOffers = offers.filter((o) => o.status === 'pending');
  const isOwner = request.client_id === getUser()?.id;

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <div className="flex items-center p-4 bg-white border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="text-gray-600 flex items-center justify-center mr-2">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 className="text-xl font-bold text-gray-900">Détail de la demande</h1>
      </div>

      <div className="p-4 space-y-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start mb-2">
            <h2 className="font-bold text-lg text-gray-900">{request.title}</h2>
            <span className="bg-teal-100 text-teal-800 text-xs px-2 py-1 rounded-full font-medium">
              {REQUEST_STATUS_LABELS[request.status] ?? request.status}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
            <span className="bg-gray-100 px-2 py-0.5 rounded-full">{REQUEST_TYPE_LABELS[request.type]}</span>
            {request.location && <span>· {request.location}</span>}
          </div>
          <p className="text-sm text-gray-600 mb-3">{request.description}</p>
          <div className="flex justify-between items-center border-t border-gray-100 pt-3">
            <span className="text-sm text-gray-600">Budget max</span>
            <span className="font-bold text-teal-700">{formatXof(request.budget_xof)}</span>
          </div>
        </div>

        {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
        {notice && <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{notice}</div>}

        <div>
          <h3 className="font-semibold text-gray-700 mb-3">
            Offres reçues {offers.length > 0 && `(${offers.length})`}
          </h3>

          {offers.length === 0 && (
            <div className="bg-white p-5 rounded-xl border border-gray-100 text-center">
              <p className="text-sm text-gray-500">
                Aucune offre pour le moment — les intervenants vérifiés peuvent proposer leurs services.
              </p>
            </div>
          )}

          {offers.map((offer) => (
            <div key={offer.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-3">
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-bold text-gray-900">{offer.intervenant?.name ?? `Intervenant #${offer.intervenant_id}`}</h4>
                <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${
                  offer.status === 'accepted' ? 'bg-green-100 text-green-700'
                  : offer.status === 'rejected' ? 'bg-gray-100 text-gray-500'
                  : 'bg-amber-100 text-amber-700'
                }`}>
                  {OFFER_STATUS_LABELS[offer.status] ?? offer.status}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="font-bold text-teal-700">{formatXof(offer.price_xof)}</span>
                <span className="text-xs text-gray-500">Délai : {offer.delay_hours} h</span>
              </div>
              {offer.message && <p className="text-xs text-gray-500 italic mb-3">« {offer.message} »</p>}

              {isOwner && offer.status === 'pending' && request.status === 'published' && (
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => respond(offer.id, 'accept')}
                    disabled={acting !== null}
                    className="flex-1 bg-teal-700 text-white font-semibold py-2 rounded-lg hover:bg-teal-800 disabled:opacity-50 text-sm"
                  >
                    {acting === offer.id ? '…' : 'Accepter cette offre'}
                  </button>
                  <button
                    onClick={() => respond(offer.id, 'reject')}
                    disabled={acting !== null}
                    className="px-4 border border-red-300 text-red-600 font-semibold rounded-lg hover:bg-red-50 disabled:opacity-50 text-sm"
                  >
                    Refuser
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
