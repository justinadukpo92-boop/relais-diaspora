import { Link } from 'react-router-dom';

export default function IntervenantHome() {
  return (
    <div className="min-h-screen bg-gray-50 pb-20 relative">
      {/* Header */}
      <div className="flex justify-between items-center p-4 bg-white border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900">Bonjour, Koffi</h1>
        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-600">
          <span className="material-symbols-outlined">notifications</span>
        </div>
      </div>

      <div className="p-4">
        {/* Status Banner */}
        <div className="bg-teal-50 border border-teal-100 p-3 rounded-lg flex items-center gap-2 mb-6">
          <span className="material-symbols-outlined text-teal-600 text-[20px]">verified</span>
          <span className="text-sm font-medium text-teal-800">Compte validé</span>
        </div>

        <h2 className="font-semibold text-gray-700 mb-4">Missions disponibles</h2>

        {/* Carte Mission 1 */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-bold text-gray-900">Courses au marché</h3>
            <span className="font-bold text-teal-700">15 000 FCFA</span>
          </div>
          <div className="flex items-center text-sm text-gray-500 mb-4 gap-1">
            <span className="material-symbols-outlined text-[16px]">location_on</span>
            Bè-Kpota, Lomé
          </div>
          <Link to="/intervenant-mission" className="block w-full text-center border-2 border-teal-600 text-teal-700 font-semibold py-2 rounded-lg hover:bg-teal-50 transition-colors">
            Proposer une offre
          </Link>
        </div>

        {/* Carte Mission 2 */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-bold text-gray-900">Réparation du mur</h3>
            <span className="font-bold text-teal-700">45 000 FCFA</span>
          </div>
          <div className="flex items-center text-sm text-gray-500 mb-4 gap-1">
            <span className="material-symbols-outlined text-[16px]">location_on</span>
            Agoè, Lomé
          </div>
          <button className="block w-full text-center border-2 border-teal-600 text-teal-700 font-semibold py-2 rounded-lg hover:bg-teal-50 transition-colors">
            Proposer une offre
          </button>
        </div>
      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around p-3">
        <Link to="/intervenant" className="flex flex-col items-center text-teal-700">
          <span className="material-symbols-outlined">list_alt</span>
          <span className="text-[10px] mt-1 font-medium">Disponibles</span>
        </Link>
        <Link to="#" className="flex flex-col items-center text-gray-400">
          <span className="material-symbols-outlined">assignment</span>
          <span className="text-[10px] mt-1">Mes missions</span>
        </Link>
        <Link to="#" className="flex flex-col items-center text-gray-400">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[10px] mt-1">Profil</span>
        </Link>
      </div>
    </div>
  );
}