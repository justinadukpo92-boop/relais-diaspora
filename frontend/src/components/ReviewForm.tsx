import { useState } from 'react';
import { api, ApiError, type Review } from '../lib/api';

interface Props {
  missionId: number;
  existing: Review[];
  onDone: () => void;
}

/** Avis post-mission — J6 front : POST /missions/{id}/review {rating, comment}. */
export default function ReviewForm({ missionId, existing, onDone }: Props) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (done || existing.length > 0) {
    return (
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-700 mb-2">Votre avis</h3>
        {existing.map((r) => (
          <p key={r.id} className="text-sm text-gray-700">
            {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
            {r.comment && <span className="text-gray-500"> — {r.comment}</span>}
          </p>
        ))}
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) return;
    setBusy(true); setError(null);
    try {
      await api(`/missions/${missionId}/review`, {
        method: 'POST',
        body: { rating, comment: comment.trim() || null },
      });
      setDone(true);
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur réseau.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
      <h3 className="font-semibold text-gray-700 mb-3">Votre avis sur cette mission</h3>
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm mb-3">{error}</div>}
      <div className="flex gap-1 mb-3">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            className="text-3xl leading-none"
          >
            <span className={(hover || rating) >= n ? 'text-amber-400' : 'text-gray-300'}>★</span>
          </button>
        ))}
      </div>
      <textarea
        rows={2}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Commentaire (optionnel)"
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm mb-3"
      />
      <button
        type="submit"
        disabled={busy || !rating}
        className="w-full bg-teal-700 text-white font-bold py-3 rounded-lg hover:bg-teal-800 disabled:opacity-50"
      >
        {busy ? 'Envoi…' : 'Publier mon avis'}
      </button>
    </form>
  );
}
