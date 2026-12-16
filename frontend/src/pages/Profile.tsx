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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50 to-emerald-50 pb-24">
      <header className="bg-gradient-to-r from-teal-600 via-emerald-600 to-green-600 text-white p-6 shadow-lg flex items-center gap-3">
        <Link to={homeForRole(user.role)} className="text-white/90 hover:text-white" aria-label="Retour à l’accueil" >
          <span className="material-symbols-outlined text-2xl">arrow_back</span>
        </Link>
        <h1 className="text-2xl font-bold">Mon profil</h1>
      </header>

      <main className="p-4 space-y-4">
        <section className="bg-white p-6 rounded-2xl shadow-lg border border-white/50 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-teal-500 to-emerald-500 text-white flex items-center justify-center text-3xl font-bold shadow-md">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h2 className="font-bold text-xl text-gray-900 mt-4">{user.name}</h2>
          <p className="text-sm text-gray-500 mt-1">{ROLE_LABELS[user.role]}</p>
        </section>

        <section className="bg-white p-5 rounded-2xl shadow-lg border border-white/50 divide-y divide-gray-100">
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

        {user.role === 'intervenant' && (
          <Link to="/profits" className="block bg-gradient-to-r from-teal-600 to-emerald-600 text-white p-5 rounded-2xl font-medium flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition">
            <span className="material-symbols-outlined">account_balance_wallet</span>
            Voir mes revenus
          </Link>
        )}

        <Link to="/aide" className="block bg-white p-5 rounded-2xl border border-white/50 text-teal-700 font-medium shadow-lg hover:shadow-xl transition">
          Consulter le guide d’utilisation
        </Link>

        {error && <p role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</p>}
        <button
          type="button"
          onClick={logout}
          disabled={busy}
          className="w-full bg-white border border-red-200 text-red-700 font-semibold p-4 rounded-2xl shadow-lg hover:shadow-xl transition disabled:opacity-50"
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
