import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BottomNavigation from '../components/BottomNavigation';
import { api, ApiError, clearSession, getUser, homeForRole, type User } from '../lib/api';

const ROLE_LABELS: Record<User['role'], string> = {
  client: 'Client',
  intervenant: 'Intervenant',
  responsable: 'Responsable',
  admin: 'Administrateur',
};

export default function Profile() {
  const navigate = useNavigate();
  const [user] = useState<User | null>(getUser);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) navigate('/');
  }, [navigate, user]);

  const logout = async () => {
    setBusy(true);
    setError(null);
    try {
      await api('/auth/logout', { method: 'POST' });
      clearSession();
      navigate('/');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Impossible de vous déconnecter. Vérifiez votre connexion.');
    } finally {
      setBusy(false);
    }
  };

  if (!user) return null;

  const statusLabel = user.status === 'active' ? 'Actif' : user.status === 'pending' ? 'En attente de validation' : user.status ?? '—';

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-white border-b border-gray-100 p-4 flex items-center gap-3">
        <Link to={homeForRole(user.role)} aria-label="Retour à l’accueil" className="text-gray-600">
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Mon profil</h1>
      </header>

      <main className="p-4 space-y-4">
        <section className="bg-white p-5 rounded-xl border border-gray-100 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-teal-100 text-teal-800 flex items-center justify-center text-2xl font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h2 className="font-bold text-lg text-gray-900 mt-3">{user.name}</h2>
          <p className="text-sm text-gray-500">{ROLE_LABELS[user.role]}</p>
        </section>

        <section className="bg-white p-4 rounded-xl border border-gray-100 divide-y divide-gray-100">
          <div className="py-3 first:pt-0">
            <p className="text-xs text-gray-500">Adresse e-mail</p>
            <p className="text-sm text-gray-900 mt-1">{user.email}</p>
          </div>
          <div className="py-3">
            <p className="text-xs text-gray-500">Téléphone</p>
            <p className="text-sm text-gray-900 mt-1">{user.phone ?? 'Non renseigné'}</p>
          </div>
          <div className="py-3 last:pb-0">
            <p className="text-xs text-gray-500">Statut du compte</p>
            <p className="text-sm text-gray-900 mt-1">{statusLabel}</p>
          </div>
        </section>

        <Link to="/aide" className="block bg-white p-4 rounded-xl border border-gray-100 text-teal-700 font-medium">
          Consulter le guide d’utilisation
        </Link>

        {error && <p role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</p>}
        <button
          type="button"
          onClick={logout}
          disabled={busy}
          className="w-full bg-white border border-red-200 text-red-700 font-semibold p-3 rounded-xl disabled:opacity-50"
        >
          {busy ? 'Déconnexion…' : 'Se déconnecter'}
        </button>
      </main>

      {(user.role === 'client' || user.role === 'intervenant') && (
        <BottomNavigation role={user.role} active="profile" />
      )}
    </div>
  );
}
