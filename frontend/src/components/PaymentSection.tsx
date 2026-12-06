import { useState } from 'react';
import { api, ApiError, PAYMENT_STATUS_LABELS, formatXof, type Payment } from '../lib/api';

interface Props {
  missionId: number;
  payment: Payment | null;
  amountXof: number;
  onRefresh: () => void;
}

/**
 * Section paiement — J6 front.
 * - POST /payments : initier le sequestre (montant = prix offre, verifie serveur)
 * - POST /payments/{id}/dispute : ouvrir un litige
 * Les webhooks PSP sont backend (binome) — le statut se rafraichit par polling parent.
 */
export default function PaymentSection({ missionId, payment, amountXof, onRefresh }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [disputeOpen, setDisputeOpen] = useState(false);
  const [reason, setReason] = useState('');

  const status = payment?.status ?? 'none';
  const statusLabel = PAYMENT_STATUS_LABELS[status] ?? status;

  const canPay = status === 'initiated' || status === 'awaiting_funds';
  const canDispute = payment && !['closed', 'refunded', 'disputed'].includes(status);

  const pay = async () => {
    setBusy(true); setError(null); setNotice(null);
    try {
      await api('/payments', {
        method: 'POST',
        body: { mission_id: missionId, amount_xof: amountXof },
      });
      setNotice('Paiement initié — les fonds sont en cours de séquestre.');
      onRefresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur réseau.');
    } finally {
      setBusy(false);
    }
  };

  const dispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payment || !reason.trim()) return;
    setBusy(true); setError(null); setNotice(null);
    try {
      await api(`/payments/${payment.id}/dispute`, {
        method: 'POST',
        body: { reason: reason.trim() },
      });
      setNotice('Litige ouvert — le responsable va examiner.');
      setDisputeOpen(false);
      setReason('');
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
          {busy ? 'Paiement…' : 'Procéder au paiement (séquestre)'}
        </button>
      )}

      {canDispute && !disputeOpen && (
        <button
          onClick={() => setDisputeOpen(true)}
          className="w-full bg-white text-orange-600 border border-orange-300 font-semibold py-3 rounded-lg hover:bg-orange-50"
        >
          Ouvrir un litige
        </button>
      )}

      {disputeOpen && (
        <form onSubmit={dispute} className="space-y-3 border-t border-gray-100 pt-3">
          <textarea
            rows={3}
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Décrivez le problème (mission non conforme, retard, etc.)"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="flex-1 bg-orange-600 text-white font-semibold py-2 rounded-lg disabled:opacity-50">
              {busy ? 'Envoi…' : 'Confirmer le litige'}
            </button>
            <button type="button" onClick={() => setDisputeOpen(false)} className="px-4 border border-gray-300 rounded-lg text-sm">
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
