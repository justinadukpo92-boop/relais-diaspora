import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  api, getUser, clearSession,
  REQUEST_STATUS_LABELS, MISSION_STATUS_LABELS,
  type ServiceRequest, type Mission,
} from '../lib/api';

export default function Home() {
  const navigate = useNavigate();
  const user = getUser();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    Promise.all([
      api<ServiceRequest[]>('/requests'),
      api<Mission[]>('/missions'),
    ])
      .then(([reqs, misses]) => {
        setRequests(reqs);
        setMissions(misses);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [navigate, user]);

  const missionByRequest = new Map(missions.map((m) => [m.request_id, m]));

  const statusBadge = (status: string) => {
    const cls = status === 'published' || status === 'assigned' || status === 'in_progress'
      ? 'bg-teal-100 text-teal-800'
      : status === 'completed' || status === 'closed' || status === 'confirmed'
        ? 'bg-green-100 text-green-800'
        : 'bg-gray-100 text-gray-600';
    return (
      <span className={`text-xs px-2 py-1 rounded-full font-medium ${cls}`}>
        {REQUEST_STATUS_LABELS[status] ?? MISSION_STATUS_LABELS[status] ?? status}
      </span>
    );
  };

  const logout = () => {
    api('/auth/logout', { method: 'POST' }).catch(() => {});
    clearSession();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 relative">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold">Bonjour, {user?.name?.split(' ')[0] ?? ''}</h1>
        <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center text-teal-700 font-bold">
          {user?.name?.charAt(0).toUpperCase() ?? '?'}
        </div>
      </div>

      <h2 className="font-semibold text-gray-700 mb-4">Mes demandes</h2>

      {loading && <p className="text-sm text-gray-400">Chargement…</p>}
      {!loading && requests.length === 0 && (
        <p className="text-sm text-gray-400">Aucune demande pour le moment.</p>
      )}

      {requests.map((req) => {
        const mission = missionByRequest.get(req.id);
        const inner = (
          <>
            <div className="flex justify-between items-start">
              <h3 className="font-bold text-gray-900">{req.title}</h3>
              {statusBadge(mission ? mission.status : req.status)}
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {req.location ?? ''} · {new Date(req.created_at).toLocaleDateString('fr-FR')}
            </p>
          </>
        );
        return mission ? (
          <Link key={req.id} to={`/mission/${mission.id}`} className="block bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-3 hover:shadow-md transition-shadow">
            {inner}
          </Link>
        ) : (
          <Link key={req.id} to={`/request/${req.id}`} className="block bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-3 hover:shadow-md transition-shadow">
            {inner}
          </Link>
        );
      })}

      <div className="flex justify-center gap-6 mt-4 text-sm">
        <Link to="/aide" className="text-teal-700 font-medium">Guide d'utilisation</Link>
        <button onClick={logout} className="text-gray-500 underline">
          (Déconnexion)
        </button>
      </div>

      <Link
        to="/new-request"
        className="fixed bottom-6 right-6 w-14 h-14 bg-teal-700 text-white rounded-full flex items-center justify-center text-2xl shadow-lg hover:bg-teal-800 transition-colors"
      >
        +
      </Link>
    </div>
  );
}
