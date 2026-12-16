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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50 to-emerald-50 pb-24">
      <header className="bg-gradient-to-r from-teal-600 via-emerald-600 to-green-600 text-white p-6 shadow-lg">
        <h1 className="text-2xl font-bold">Mes missions</h1>
        <p className="text-teal-100 text-sm mt-1">Suivez vos missions en cours</p>
      </header>

      <main className="p-4 space-y-4">
        {loading && (
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-white/50 text-center">
            <span className="material-symbols-outlined text-4xl text-teal-600 animate-spin">refresh</span>
            <p className="text-sm text-gray-500 mt-3">Chargement des missions…</p>
          </div>
        )}
        {error && (
          <div role="alert" className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm flex items-center gap-3">
            <span className="material-symbols-outlined text-red-600">error</span>
            {error}
          </div>
        )}
        {!loading && !error && missions.length === 0 && (
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-white/50 text-center">
            <span className="material-symbols-outlined text-6xl text-gray-300">assignment_late</span>
            <p className="font-medium text-gray-800 mt-3">Aucune mission pour le moment</p>
            <p className="text-sm text-gray-500 mt-2">
              {user.role === 'intervenant'
                ? 'Les missions acceptées apparaîtront ici.'
                : 'Lorsqu une offre sera acceptée, vous pourrez suivre la mission ici.'}
            </p>
          </div>
        )}

        {missions.map((mission) => (
          <Link
            key={mission.id}
            to={missionPath(mission)}
            className="block bg-white p-5 rounded-2xl shadow-lg border border-white/50 hover:shadow-xl transition-all hover:scale-[1.02]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <h2 className="font-bold text-gray-900 text-lg">
                  {mission.request?.title ?? `Mission #${mission.id}`}
                </h2>
                <p className="text-xs text-gray-400 mt-1">Mission #{mission.id}</p>
              </div>
              <span className="shrink-0 text-xs px-3 py-1.5 rounded-full bg-teal-100 text-teal-800 font-semibold">
                {MISSION_STATUS_LABELS[mission.status] ?? mission.status}
              </span>
            </div>
            {mission.offer?.price_xof != null && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-lg font-bold text-teal-700">{formatXof(mission.offer.price_xof)}</p>
              </div>
            )}
          </Link>
        ))}
      </main>

      <BottomNavigation role={user.role} active="missions" />
    </div>
  );
}
