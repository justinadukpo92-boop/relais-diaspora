import { Link } from 'react-router-dom';

export default function MissionTracking() {
  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Header */}
      <div className="flex items-center p-4 bg-white border-b border-gray-100">
        <Link to="/home" className="text-gray-600 flex items-center justify-center mr-2">
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Suivi de mission</h1>
      </div>

      <div className="p-4 space-y-6">
        {/* Carte Résumé */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start mb-2">
            <h2 className="font-bold text-lg text-gray-900">Courses au marché</h2>
            <span className="bg-teal-100 text-teal-800 text-xs px-2 py-1 rounded-full font-medium">En cours</span>
          </div>
          <p className="text-sm text-gray-500">Intervenant : Koffi (masqué)</p>
        </div>

        {/* Timeline */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-700 mb-4">Avancement</h3>
          
          <div className="flex flex-col">
            {/* Étape 1 */}
            <div className="flex">
              <div className="flex flex-col items-center mr-4">
                <div className="w-6 h-6 rounded-full bg-teal-600 flex items-center justify-center text-white">
                  <span className="material-symbols-outlined text-[14px]">check</span>
                </div>
                <div className="w-0.5 h-10 bg-teal-600"></div>
              </div>
              <div className="pt-1">
                <p className="text-sm font-medium text-gray-900">Demande publiée</p>
              </div>
            </div>

            {/* Étape 2 */}
            <div className="flex">
              <div className="flex flex-col items-center mr-4">
                <div className="w-6 h-6 rounded-full bg-teal-600 flex items-center justify-center text-white">
                  <span className="material-symbols-outlined text-[14px]">check</span>
                </div>
                <div className="w-0.5 h-10 bg-teal-600"></div>
              </div>
              <div className="pt-1">
                <p className="text-sm font-medium text-gray-900">Offre acceptée</p>
              </div>
            </div>

            {/* Étape 3 */}
            <div className="flex">
              <div className="flex flex-col items-center mr-4">
                <div className="w-6 h-6 rounded-full border-2 border-teal-600 bg-white flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-teal-600"></div>
                </div>
              </div>
              <div className="pt-1">
                <p className="text-sm font-bold text-teal-700">En cours d'achat</p>
              </div>
            </div>
          </div>
        </div>

        {/* Boutons d'action avec icônes Google */}
        <div className="space-y-3">
          <button className="w-full bg-teal-700 text-white font-bold py-3 rounded-lg hover:bg-teal-800 transition-colors flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-[20px]">chat</span> Ouvrir le chat
          </button>
          <button className="w-full bg-white text-teal-700 border-2 border-teal-700 font-bold py-3 rounded-lg hover:bg-teal-50 transition-colors flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-[20px]">call</span> Appeler l'intervenant
          </button>
        </div>

        {/* Code de remise */}
        <div className="bg-gray-100 p-4 rounded-xl border border-gray-200">
          <label className="block text-sm font-medium text-gray-700 mb-2">Code de remise à 6 chiffres</label>
          <input
            type="text"
            placeholder="******"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-center tracking-widest text-lg font-bold"
            maxLength={6}
          />
        </div>
      </div>
    </div>
  );
}