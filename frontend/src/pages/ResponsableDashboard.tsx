import { Link } from 'react-router-dom';

export default function ResponsableDashboard() {
  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Header */}
      <div className="flex items-center p-4 bg-white border-b border-gray-100">
        <div className="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center mr-3 text-teal-700">
          <span className="material-symbols-outlined text-[20px]">security</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900">Espace Responsable</h1>
      </div>

      <div className="p-4 space-y-6">
        {/* Stats Row */}
        <div className="flex gap-3">
          <div className="flex-1 bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
            <p className="text-xs text-gray-500 mb-1">Alertes</p>
            <p className="text-2xl font-bold text-red-500">3</p>
          </div>
          <div className="flex-1 bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
            <p className="text-xs text-gray-500 mb-1">Litiges</p>
            <p className="text-2xl font-bold text-orange-500">1</p>
          </div>
          <div className="flex-1 bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
            <p className="text-xs text-gray-500 mb-1">À valider</p>
            <p className="text-2xl font-bold text-teal-600">2</p>
          </div>
        </div>

        {/* Alertes récentes */}
        <div>
          <h2 className="font-semibold text-gray-700 mb-3">Alertes récentes</h2>
          
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-3">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-bold text-sm text-gray-900">Tentative de partage de contact</h3>
              <span className="bg-red-100 text-red-700 text-[10px] px-2 py-1 rounded-full font-bold">Nouveau</span>
            </div>
            <p className="text-xs text-gray-500">Mission #42</p>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-3">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-bold text-sm text-gray-900">Litige signalé</h3>
              <span className="bg-orange-100 text-orange-700 text-[10px] px-2 py-1 rounded-full font-bold">En attente</span>
            </div>
            <p className="text-xs text-gray-500">Mission #38</p>
          </div>
        </div>

        {/* Bouton d'action */}
        <button className="w-full bg-teal-700 text-white font-bold py-3 rounded-lg hover:bg-teal-800 transition-colors">
          Voir toutes les alertes
        </button>
        
        <Link to="/" className="block text-center text-sm text-gray-500 underline mt-4">
          (Déconnexion)
        </Link>
      </div>
    </div>
  );
}