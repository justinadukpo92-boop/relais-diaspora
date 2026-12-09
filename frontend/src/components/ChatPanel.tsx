import { useEffect, useRef, useState } from 'react';
import { api, ApiError, getUser } from '../lib/api';

interface ChatMessage {
  id: number;
  mission_id: number;
  content: string;
  created_at: string;
  // Le contrat peut evoluer : le back ajoutera sender/user_id pour distinguer les bulles.
  user_id?: number;
  sender?: { id: number; name: string } | string;
}

interface Props {
  missionId: number;
  onClose: () => void;
}

/**
 * Chat de mission — J5 front.
 * GET/POST /api/v1/missions/{id}/messages (backend binome en cours).
 * 422 = message bloque par la detection anti-contact -> avertissement.
 * Polling 5s en attendant Reverb (temps reel).
 */
export default function ChatPanel({ missionId, onClose }: Props) {
  const me = getUser();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  const load = async () => {
    try {
      const data = await api<ChatMessage[]>(`/missions/${missionId}/messages`);
      setMessages(data);
    } catch {
      // Backend pas encore livre : on garde une liste vide sans casser l'UI.
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [missionId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const isMine = (m: ChatMessage): boolean => {
    if (m.user_id !== undefined && me) return m.user_id === me.id;
    if (typeof m.sender === 'object' && m.sender && me) return m.sender.id === me.id;
    return false;
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content || sending) return;
    setSending(true);
    setError(null);
    setBlocked(null);
    try {
      const msg = await api<ChatMessage>(`/missions/${missionId}/messages`, {
        method: 'POST',
        body: { content },
      });
      setMessages((prev) => [...prev, msg]);
      setDraft('');
    } catch (err) {
      // 422 sans `errors` = blocage anti-contact (reason/alert_id) ;
      // 422 avec `errors` = validation Laravel classique.
      if (err instanceof ApiError && err.status === 422 && !err.errors) {
        setBlocked(err.message || 'Message bloqué : coordonnées personnelles détectées.');
      } else {
        setError(err instanceof Error ? err.message : 'Erreur réseau.');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col">
      {/* Header */}
      <div className="flex items-center p-4 bg-teal-700 text-white">
        <button onClick={onClose} className="mr-3 text-xl">←</button>
        <div>
          <h2 className="font-bold">Chat mission</h2>
          <p className="text-xs text-teal-100">Les coordonnées personnelles sont interdites</p>
        </div>
      </div>

      {/* Fil */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
        {loading && <p className="text-center text-sm text-gray-400">Chargement…</p>}
        {!loading && messages.length === 0 && (
          <p className="text-center text-sm text-gray-400 mt-10">
            Aucun message. Démarrez la conversation — restez dans le cadre de la mission.
          </p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`flex ${isMine(m) ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm ${
                isMine(m) ? 'bg-teal-600 text-white rounded-br-sm' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'
              }`}
            >
              <p>{m.content}</p>
              <p className={`text-[10px] mt-1 ${isMine(m) ? 'text-teal-100' : 'text-gray-400'}`}>
                {typeof m.sender === 'object' && m.sender && !isMine(m) && (
                  <span className="font-medium">{m.sender.name} · </span>
                )}
                {new Date(m.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Avertissements */}
      {blocked && (
        <div className="mx-4 mt-3 p-3 bg-amber-50 border border-amber-300 text-amber-800 rounded-lg text-sm">
          ⚠️ {blocked} Ce message n'a pas été envoyé ni enregistré.
        </div>
      )}
      {error && (
        <div className="mx-4 mt-3 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>
      )}

      {/* Saisie */}
      <form onSubmit={send} className="p-3 bg-white border-t border-gray-100 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Votre message…"
          maxLength={2000}
          className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          className="bg-teal-700 text-white px-5 rounded-full font-semibold disabled:opacity-50"
        >
          ➤
        </button>
      </form>
    </div>
  );
}
