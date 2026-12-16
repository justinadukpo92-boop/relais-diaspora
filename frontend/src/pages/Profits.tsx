import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BottomNavigation from '../components/BottomNavigation';
import { api, ApiError, getUser, homeForRole, type User } from '../lib/api';

interface ProfitSummary {
  totalEarnings: number;
  completedMissions: number;
  pendingPayments: number;
  avgRating: number;
}

interface ProfitItem {
  id: number;
  missionId: number;
  amount: number;
  status: 'pending' | 'paid' | 'disputed';
  date: string;
  missionTitle: string;
}

export default function Profits() {
  const navigate = useNavigate();
  const [user] = useState<User | null>(getUser);
  const [summary, setSummary] = useState<ProfitSummary | null>(null);
  const [profits, setProfits] = useState<ProfitItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    // TODO: Remplacer par vrai appel API quand le back-end est prêt
    // api<ProfitSummary>('/profits/summary').then(setSummary)
    // api<ProfitItem[]>('/profits').then(setProfits)

    // Données simulées pour le moment
    setSummary({
      totalEarnings: 150000,
      completedMissions: 12,
      pendingPayments: 2,
      avgRating: 4.5,
    });

    setProfits([
      { id: 1, missionId: 101, amount: 12000, status: 'paid', date: '2026-12-10', missionTitle: 'Livraison colis' },
      { id: 2, missionId: 102, amount: 8500, status: 'paid', date: '2026-12-08', missionTitle: 'Démarche administrative' },
      { id: 3, missionId: 103, amount: 15000, status: 'pending', date: '2026-12-05', missionTitle: 'Réparation téléphone' },
      { id: 4, missionId: 104, amount: 20000, status: 'pending', date: '2026-12-03', missionTitle: 'Achat médicaments' },
    ]);

    setLoading(false);
  }, [navigate, user]);

  const formatXof = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (status: ProfitItem['status']) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800 border-green-200';
      case 'pending': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'disputed': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusLabel = (status: ProfitItem['status']) => {
    switch (status) {
      case 'paid': return 'Payé';
      case 'pending': return 'En attente';
      case 'disputed': return 'Litige';
      default: return status;
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50 to-emerald-50 pb-24">
      {/* Header époustouflant avec dégradé */}
      <header className="bg-gradient-to-r from-teal-600 via-emerald-600 to-green-600 text-white p-6 shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <Link to={homeForRole(user.role)} aria-label="Retour" className="text-white/90 hover:text-white">
            <span className="material-symbols-outlined text-2xl">arrow_back</span>
          </Link>
          <h1 className="text-2xl font-bold">Mes revenus</h1>
        </div>
        <p className="text-teal-100 text-sm">Suivez vos gains et paiements</p>
      </header>

      <main className="p-4 space-y-6">
        {/* Cartes de résumé */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl p-4 shadow-lg border border-white/50">
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-teal-600 text-2xl">account_balance_wallet</span>
              <p className="text-xs text-gray-500 font-medium">Total gagné</p>
            </div>
            <p className="text-2xl font-bold text-teal-700">{summary ? formatXof(summary.totalEarnings) : '—'}</p>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-lg border border-white/50">
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-emerald-600 text-2xl">task_alt</span>
              <p className="text-xs text-gray-500 font-medium">Missions</p>
            </div>
            <p className="text-2xl font-bold text-emerald-700">{summary?.completedMissions ?? 0}</p>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-lg border border-white/50">
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-amber-600 text-2xl">schedule</span>
              <p className="text-xs text-gray-500 font-medium">En attente</p>
            </div>
            <p className="text-2xl font-bold text-amber-700">{summary?.pendingPayments ?? 0}</p>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-lg border border-white/50">
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-purple-600 text-2xl">star</span>
              <p className="text-xs text-gray-500 font-medium">Note moy.</p>
            </div>
            <p className="text-2xl font-bold text-purple-700">{summary?.avgRating ?? 0}/5</p>
          </div>
        </div>

        {/* Liste des transactions */}
        <section className="bg-white rounded-2xl shadow-lg border border-white/50 overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-900 text-lg">Historique des paiements</h2>
          </div>

          {loading && <p className="p-4 text-sm text-gray-500">Chargement...</p>}
          {error && <p className="p-4 text-sm text-red-600">{error}</p>}

          {!loading && !error && profits.length === 0 && (
            <div className="p-8 text-center">
              <span className="material-symbols-outlined text-6xl text-gray-300">receipt_long</span>
              <p className="text-gray-500 mt-2">Aucun paiement pour le moment</p>
            </div>
          )}

          {!loading && !error && profits.map((profit) => (
            <div key={profit.id} className="p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{profit.missionTitle}</h3>
                  <p className="text-sm text-gray-500 mt-1">Mission #{profit.missionId}</p>
                  <p className="text-xs text-gray-400 mt-1">{profit.date}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-teal-700">{formatXof(profit.amount)}</p>
                  <span className={`inline-block mt-2 text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(profit.status)}`}>
                    {getStatusLabel(profit.status)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Bouton retrait */}
        <button className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-semibold p-4 rounded-2xl shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2">
          <span className="material-symbols-outlined">payments</span>
          Demander un retrait
        </button>
      </main>

      <BottomNavigation role={user.role} active="profits" />
    </div>
  );
}
