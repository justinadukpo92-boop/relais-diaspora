import { useState } from 'react';
import { api, ApiError, PAYMENT_STATUS_LABELS, formatXof, type Payment } from '../lib/api';

interface Props {
  payment: Payment | null;
  amountXof: number;
  canInitiatePayment: boolean;
  onRefresh: () => void;
}

/**
 * Section paiement — J6 front.
 * - POST /payments/{id}/simulate-psp : simuler le paiement du séquestre
 * - POST /payments/{id}/disputes : ouvrir un litige
 * Les webhooks PSP sont backend (binome) — le statut se rafraichit par polling parent.
 */
export default function PaymentSection({ payment, amountXof, canInitiatePayment, onRefresh }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');

  const status = payment?.status ?? 'none';
  const statusLabel = PAYMENT_STATUS_LABELS[status] ?? status;

  const canPay = canInitiatePayment && payment !== null && (status === 'initiated' || status === 'awaiting_funds');
  const canDispute = payment && !['closed', 'refunded', 'disputed'].includes(status);

  const pay = async () => {
    if (!payment) return;
    setBusy(true); setError(null); setNotice(null);
    try {
      await api(`/payments/${payment.id}/simulate-psp`, { method: 'POST' });
      setNotice('Paiement simulé — actualisation du statut du séquestre.');
      onRefresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur réseau.');
    } finally {
      setBusy(false);
    }
  };

  const openDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payment || !disputeReason.trim()) return;
    setBusy(true); setError(null); setNotice(null);
    try {
      await api(`/payments/${payment.id}/disputes`, {
        method: 'POST',
        body: { reason: disputeReason.trim() },
      });
      setNotice('Litige ouvert avec succès — actualisation du statut.');
      setShowDisputeForm(false);
      setDisputeReason('');
      onRefresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur réseau.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
      <h3 className="font-semibold text-gray-700 mb-3">Paiement</h3>

      <div className="flex justify-between items-center mb-3">
        <span className="text-sm text-gray-600">Montant</span>
        <span className="font-bold text-teal-700">{formatXof(payment?.amount_xof ?? amountXof)}</span>
      </div>
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-gray-600">Statut</span>
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
          status === 'closed' ? 'bg-green-100 text-green-800'
          : status === 'disputed' ? 'bg-orange-100 text-orange-800'
          : 'bg-gray-100 text-gray-700'
        }`}>
          {statusLabel}
        </span>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm mb-3">{error}</div>}
      {notice && <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm mb-3">{notice}</div>}

      {canPay && (
        <button
          onClick={pay}
          disabled={busy}
          className="w-full bg-teal-700 text-white font-bold py-3 rounded-lg hover:bg-teal-800 disabled:opacity-50"
        >
          {busy ? 'Paiement…' : 'Simuler le paiement (séquestre)'}
        </button>
      )}

      {!canInitiatePayment && (status === 'initiated' || status === 'awaiting_funds') && (
        <p className="text-xs text-gray-500">En attente du paiement du client.</p>
      )}

      {canDispute && !showDisputeForm && (
        <button
          onClick={() => setShowDisputeForm(true)}
          disabled={busy}
          className="w-full mt-3 bg-orange-600 text-white font-semibold py-2 rounded-lg hover:bg-orange-700 disabled:opacity-50"
        >
          Ouvrir un litige
        </button>
      )}

      {showDisputeForm && (
        <form onSubmit={openDispute} className="mt-3 space-y-2">
          <textarea
            value={disputeReason}
            onChange={(e) => setDisputeReason(e.target.value)}
            placeholder="Décrivez le motif du litige..."
            required
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy || !disputeReason.trim()}
              className="flex-1 bg-orange-600 text-white font-semibold py-2 rounded-lg hover:bg-orange-700 disabled:opacity-50"
            >
              {busy ? 'Envoi…' : 'Envoyer'}
            </button>
            <button
              type="button"
              onClick={() => { setShowDisputeForm(false); setDisputeReason(''); }}
              className="px-4 border border-gray-300 rounded-lg text-sm"
            >
              Annuler
            </button>
          </div>
        </form>
      )}

      {status === 'disputed' && (
        <p className="text-xs text-orange-700 bg-orange-50 border border-orange-200 rounded-lg p-2 mt-2">
          Litige en cours d'examen par le responsable.
        </p>
      )}
    </div>
  );
}
