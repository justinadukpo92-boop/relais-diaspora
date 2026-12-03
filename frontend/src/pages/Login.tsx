import { Link } from 'react-router-dom';

export default function Login() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Relais Diaspora</h1>
      <p className="text-gray-500 mb-8 text-center">Connectez-vous pour continuer</p>

      {/* Champ Téléphone */}
      <div className="w-full max-w-sm mb-4">
        <input
          type="tel"
          placeholder="Entrez votre numéro"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
      </div>

      {/* Bouton OTP */}
      <button className="w-full max-w-sm bg-teal-600 text-white font-bold py-3 rounded-lg hover:bg-teal-700 transition-colors mb-6">
        Recevoir le code OTP
      </button>

      {/* Choix du rôle */}
      <div className="flex gap-4 w-full max-w-sm mb-8">
        <button className="flex-1 border-2 border-teal-600 text-teal-700 font-semibold py-2 rounded-lg bg-teal-50">
          Client
        </button>
        <button className="flex-1 border-2 border-gray-200 text-gray-500 font-semibold py-2 rounded-lg">
          Intervenant
        </button>
      </div>

      <p className="text-xs text-gray-400">Politique de confidentialité</p>

      {/* Lien temporaire vers l'accueil pour tester */}
      <Link to="/home" className="mt-8 text-sm text-teal-600 underline">
        (Tester la connexion)
      </Link>
    </div>
  );
}