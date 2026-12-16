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

interface WithdrawalFormData {
  amount_xof: number;
  payment_method: 'mobile_money' | 'bank_transfer';
  payment_details: {
    phone?: string;
    bank_name?: string;
    account_number?: string;
  };
  notes?: string;
}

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

  // Modal de retrait
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
  const [withdrawalLoading, setWithdrawalLoading] = useState(false);
  const [withdrawalError, setWithdrawalError] = useState<string | null>(null);
  const [withdrawalSuccess, setWithdrawalSuccess] = useState(false);
  const [withdrawalForm, setWithdrawalForm] = useState<WithdrawalFormData>({
    amount_xof: 0,
    payment_method: 'mobile_money',
    payment_details: { phone: '' },
    notes: '',
  });

  // Simulation de frais (0.5% pour mobile money, 1% pour virement)
  const getFees = (amount: number, method: 'mobile_money' | 'bank_transfer') => {
    const feeRate = method === 'mobile_money' ? 0.005 : 0.01;
    return Math.round(amount * feeRate);
  };

  const netAmount = withdrawalForm.amount_xof - getFees(withdrawalForm.amount_xof, withdrawalForm.payment_method);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    const fetchData = async () => {
      try {
        const [summaryData, profitsData] = await Promise.all([
          api<ProfitSummary>('/profits/summary'),
          api<ProfitItem[]>('/profits'),
        ]);
        setSummary(summaryData);
        setProfits(profitsData);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Erreur lors du chargement des données');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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

  const handleWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawalLoading(true);
    setWithdrawalError(null);

    try {
      await api('/withdrawals', {
        method: 'POST',
        body: JSON.stringify(withdrawalForm),
      });
      setWithdrawalSuccess(true);
      setTimeout(() => {
        setShowWithdrawalModal(false);
        setWithdrawalSuccess(false);
        setWithdrawalForm({
          amount_xof: 0,
          payment_method: 'mobile_money',
          payment_details: { phone: '' },
          notes: '',
        });
      }, 2000);
    } catch (err) {
      if (err instanceof ApiError) {
        setWithdrawalError(err.message);
      } else {
        setWithdrawalError('Erreur lors de la demande de retrait');
      }
    } finally {
      setWithdrawalLoading(false);
    }
  };

  const availableBalance = summary?.totalEarnings ?? 0;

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
        <button
          onClick={() => setShowWithdrawalModal(true)}
          disabled={!summary || summary.totalEarnings < 1000}
          className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-semibold p-4 rounded-2xl shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined">payments</span>
          Demander un retrait
        </button>

        {/* Modal de retrait */}
        {showWithdrawalModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Demander un retrait</h2>
                  <button
                    onClick={() => setShowWithdrawalModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>

                {withdrawalSuccess ? (
                  <div className="text-center py-8">
                    <span className="material-symbols-outlined text-6xl text-green-500">check_circle</span>
                    <p className="text-gray-900 font-semibold mt-4">Demande de retrait envoyée !</p>
                    <p className="text-gray-500 text-sm mt-2">Votre demande sera traitée sous 24-48h.</p>
                  </div>
                ) : (
                  <form onSubmit={handleWithdrawal} className="space-y-4">
                    {/* Simulation de retrait */}
                    <div className="bg-gradient-to-r from-teal-50 to-emerald-50 rounded-xl p-4 border border-teal-100">
                      <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <span className="material-symbols-outlined text-teal-600">calculate</span>
                        Simulation de retrait
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Solde disponible :</span>
                          <span className="font-semibold text-gray-900">{formatXof(availableBalance)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Montant demandé :</span>
                          <span className="font-semibold text-gray-900">{formatXof(withdrawalForm.amount_xof)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Frais ({withdrawalForm.payment_method === 'mobile_money' ? '0.5%' : '1%'}) :</span>
                          <span className="font-semibold text-red-600">-{formatXof(getFees(withdrawalForm.amount_xof, withdrawalForm.payment_method))}</span>
                        </div>
                        <div className="border-t border-teal-200 pt-2 mt-2 flex justify-between">
                          <span className="font-semibold text-gray-900">Montant net reçu :</span>
                          <span className="font-bold text-teal-700">{formatXof(netAmount)}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Montant à retirer (min. 1 000 XOF)
                      </label>
                      <input
                        type="number"
                        min="1000"
                        max={availableBalance}
                        value={withdrawalForm.amount_xof || ''}
                        onChange={(e) => setWithdrawalForm({ ...withdrawalForm, amount_xof: parseInt(e.target.value) || 0 })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        required
                      />
                      <p className="text-xs text-gray-500 mt-1">Montant maximum : {formatXof(availableBalance)}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Montant à retirer (min. 1 000 XOF)
                      </label>
                      <input
                        type="number"
                        min="1000"
                        max={availableBalance}
                        value={withdrawalForm.amount_xof || ''}
                        onChange={(e) => setWithdrawalForm({ ...withdrawalForm, amount_xof: parseInt(e.target.value) || 0 })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Méthode de paiement
                      </label>
                      <select
                        value={withdrawalForm.payment_method}
                        onChange={(e) => setWithdrawalForm({
                          ...withdrawalForm,
                          payment_method: e.target.value as 'mobile_money' | 'bank_transfer',
                          payment_details: e.target.value === 'mobile_money' ? { phone: '' } : { bank_name: '', account_number: '' },
                        })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      >
                        <option value="mobile_money">Mobile Money</option>
                        <option value="bank_transfer">Virement bancaire</option>
                      </select>
                    </div>

                    {withdrawalForm.payment_method === 'mobile_money' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Numéro de téléphone
                        </label>
                        <input
                          type="tel"
                          value={withdrawalForm.payment_details.phone || ''}
                          onChange={(e) => setWithdrawalForm({
                            ...withdrawalForm,
                            payment_details: { ...withdrawalForm.payment_details, phone: e.target.value },
                          })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                          placeholder="+225 07 00 00 00 00"
                          required
                        />
                      </div>
                    )}

                    {withdrawalForm.payment_method === 'bank_transfer' && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Nom de la banque
                          </label>
                          <input
                            type="text"
                            value={withdrawalForm.payment_details.bank_name || ''}
                            onChange={(e) => setWithdrawalForm({
                              ...withdrawalForm,
                              payment_details: { ...withdrawalForm.payment_details, bank_name: e.target.value },
                            })}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Numéro de compte
                          </label>
                          <input
                            type="text"
                            value={withdrawalForm.payment_details.account_number || ''}
                            onChange={(e) => setWithdrawalForm({
                              ...withdrawalForm,
                              payment_details: { ...withdrawalForm.payment_details, account_number: e.target.value },
                            })}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                            required
                          />
                        </div>
                      </>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Notes (optionnel)
                      </label>
                      <textarea
                        value={withdrawalForm.notes || ''}
                        onChange={(e) => setWithdrawalForm({ ...withdrawalForm, notes: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        rows={3}
                        placeholder="Informations supplémentaires..."
                      />
                    </div>

                    {withdrawalError && (
                      <p className="text-sm text-red-600">{withdrawalError}</p>
                    )}

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => setShowWithdrawalModal(false)}
                        className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition"
                        disabled={withdrawalLoading}
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        className="flex-1 px-4 py-3 bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-semibold rounded-xl hover:shadow-lg transition disabled:opacity-50"
                        disabled={withdrawalLoading || withdrawalForm.amount_xof < 1000}
                      >
                        {withdrawalLoading ? 'Envoi...' : 'Envoyer'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <BottomNavigation role={user.role} active="profits" />
    </div>
  );
}
