import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BottomNavigation from '../components/BottomNavigation';
import {
  api, ApiError, getUser,
  MISSION_STATUS_LABELS, formatXof,
  type Mission, type User,
} from '../lib/api';

export default function Missions() {
  const navigate = useNavigate();
  const [user] = useState<User | null>(getUser);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    api<Mission[]>('/missions')
      .then(setMissions)
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err.message : 'Impossible de charger vos missions.');
      })
      .finally(() => setLoading(false));
  }, [navigate, user]);

  const missionPath = (mission: Mission) => user?.role === 'intervenant'
    ? `/intervenant-mission/${mission.id}`
    : `/mission/${mission.id}`;

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-white border-b border-gray-100 p-4">
        <h1 className="text-xl font-bold text-gray-900">Mes missions</h1>
      </header>

      <main className="p-4 space-y-3">
        {loading && <p className="text-sm text-gray-500">Chargement des missions…</p>}
        {error && <p role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</p>}
        {!loading && !error && missions.length === 0 && (
          <div className="bg-white p-5 rounded-xl border border-gray-100 text-center">
            <p className="font-medium text-gray-800">Aucune mission pour le moment</p>
            <p className="text-sm text-gray-500 mt-1">
              {user.role === 'intervenant'
                ? 'Les missions acceptées apparaîtront ici.'
                : 'Lorsqu’une offre sera acceptée, vous pourrez suivre la mission ici.'}
            </p>
          </div>
        )}

        {missions.map((mission) => (
          <Link
            key={mission.id}
            to={missionPath(mission)}
            className="block bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-semibold text-gray-900">
                {mission.request?.title ?? `Mission #${mission.id}`}
              </h2>
              <span className="shrink-0 text-xs px-2 py-1 rounded-full bg-teal-100 text-teal-800">
                {MISSION_STATUS_LABELS[mission.status] ?? mission.status}
              </span>
            </div>
            {mission.offer?.price_xof != null && (
              <p className="text-sm text-teal-700 font-semibold mt-2">{formatXof(mission.offer.price_xof)}</p>
            )}
            <p className="text-xs text-gray-500 mt-2">Mission #{mission.id}</p>
          </Link>
        ))}
      </main>

      <BottomNavigation role={user.role} active="missions" />
    </div>
  );
}
