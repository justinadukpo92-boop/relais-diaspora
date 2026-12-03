import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 p-6 relative">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold">Bonjour, Akouvi</h1>
        <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center text-teal-700 font-bold">
          A
        </div>
      </div>

      <h2 className="font-semibold text-gray-700 mb-4">Mes demandes</h2>

      {/* Carte 1 - Rendue cliquable */}
      <Link to="/mission" className="block bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-3 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start">
          <h3 className="font-bold text-gray-900">Courses au marché</h3>
          <span className="bg-teal-100 text-teal-800 text-xs px-2 py-1 rounded-full font-medium">En cours</span>
        </div>
        <p className="text-sm text-gray-500 mt-2">Aujourd'hui</p>
      </Link>

      {/* Carte 2 */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-3">
        <div className="flex justify-between items-start">
          <h3 className="font-bold text-gray-900">Réparation du mur</h3>
          <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full font-medium">En attente d'offre</span>
        </div>
        <p className="text-sm text-gray-500 mt-2">Hier</p>
      </div>

      <Link to="/" className="block text-center mt-10 text-sm text-gray-500 underline">
        (Déconnexion)
      </Link>

      {/* Bouton flottant */}
      <Link 
        to="/new-request" 
        className="fixed bottom-6 right-6 w-14 h-14 bg-teal-700 text-white rounded-full flex items-center justify-center text-2xl shadow-lg hover:bg-teal-800 transition-colors"
      >
        +
      </Link>
    </div>
  );
}