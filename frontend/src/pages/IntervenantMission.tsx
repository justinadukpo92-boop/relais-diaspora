import { Link } from 'react-router-dom';

export default function IntervenantMission() {
  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Header */}
      <div className="flex items-center p-4 bg-white border-b border-gray-100">
        <Link to="/intervenant" className="text-gray-600 flex items-center justify-center mr-2">
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Détail de la mission</h1>
      </div>

      <div className="p-4 space-y-6">
        {/* Carte Résumé */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start mb-2">
            <h2 className="font-bold text-lg text-gray-900">Courses au marché</h2>
            <span className="bg-teal-100 text-teal-800 text-xs px-2 py-1 rounded-full font-medium">En cours</span>
          </div>
          <p className="text-sm text-gray-500 mb-3">Client : Akouvi (masquée)</p>
          <div className="flex justify-between items-center border-t border-gray-100 pt-3 mt-3">
            <div className="flex items-center text-sm text-gray-600 gap-1">
              <span className="material-symbols-outlined text-[16px]">location_on</span>
              Bè-Kpota, Lomé
            </div>
            <span className="font-bold text-teal-700">15 000 FCFA</span>
          </div>
        </div>

        {/* Zone de Preuve */}
        <div className="border-2 border-dashed border-gray-300 bg-gray-50 rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-100 transition-colors">
          <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center mb-3">
            <span className="material-symbols-outlined text-teal-700">photo_camera</span>
          </div>
          <h3 className="font-bold text-gray-700 mb-1">Ajouter une preuve photo</h3>
          <p className="text-sm text-gray-500">Déposer une photo du reçu ou des articles</p>
        </div>

        {/* Boutons d'action */}
        <div className="space-y-3 pt-4">
          <button className="w-full bg-teal-700 text-white font-bold py-3 rounded-lg hover:bg-teal-800 transition-colors">
            Marquer comme livré
          </button>
          <button className="w-full bg-white text-red-500 font-medium py-3 rounded-lg hover:bg-red-50 transition-colors">
            Signaler un problème
          </button>
        </div>
      </div>
    </div>
  );
}