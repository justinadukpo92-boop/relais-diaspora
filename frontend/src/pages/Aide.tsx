import { useNavigate } from 'react-router-dom';
import { getUser } from '../lib/api';

/**
 * Guide utilisateur — livrable J8.
 * Aide contextuelle selon le rôle connecté.
 */
export default function Aide() {
  const navigate = useNavigate();
  const user = getUser();
  const role = user?.role ?? 'client';

  const sections: { title: string; items: string[] }[] =
    role === 'intervenant'
      ? [
          {
            title: 'Démarrer',
            items: [
              'Connectez-vous avec votre email et le code OTP reçu.',
              'Votre compte doit être validé par le back-office pour pouvoir proposer des offres.',
            ],
          },
          {
            title: 'Proposer et réaliser une mission',
            items: [
              'Parcourez les demandes publiées et faites une offre (prix + délai).',
              'Une fois l\'offre acceptée, la mission passe à « assignée ».',
              'Faites avancer les étapes : en cours → preuve déposée → en route → livrée.',
              'La preuve exige une photo ou une note.',
            ],
          },
          {
            title: 'Paiement et fin de mission',
            items: [
              'Le client règle la mission : les fonds sont séquestrés puis virés après confirmation.',
              'Confirmez la réception des fonds pour clôturer le paiement.',
              'Notez votre client après la mission.',
            ],
          },
        ]
      : role === 'responsable' || role === 'admin'
        ? [
            {
              title: 'Back-office',
              items: [
                'Validez ou rejetez les demandes d\'inscription des intervenants.',
                'Traitez la file des alertes anti-contact (messages bloqués).',
                'Instrisez les litiges de paiement.',
              ],
            },
          ]
        : [
            {
              title: 'Passer une demande',
              items: [
                'Créez une demande (courses, transport, démarche admin, réparation…).',
                'Choisissez l\'offre d\'un intervenant : une mission est créée et le paiement est séquestré.',
                'Suivez l\'avancement en temps réel sur l\'écran de mission.',
              ],
            },
            {
              title: 'Mission et paiement',
              items: [
                'L\'intervenant fait avancer les étapes ; vous validez la remise avec le code à 6 chiffres.',
                'Le paiement n\'est libéré qu\'après votre confirmation — c\'est le séquestre.',
                'En cas de problème, ouvrez un litige depuis la section paiement.',
              ],
            },
            {
              title: 'Communication',
              items: [
                'Le chat et l\'appel restent dans l\'application.',
                'Échanger téléphone, email ou réseau social est interdit : ces messages sont bloqués et signalés.',
              ],
            },
          ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="flex items-center mb-6">
        <button onClick={() => navigate(-1)} className="mr-3 text-xl" aria-label="Retour">←</button>
        <h1 className="text-xl font-bold">Guide d'utilisation</h1>
      </div>

      <div className="bg-teal-50 border border-teal-200 text-teal-800 rounded-xl p-4 text-sm mb-6">
        <strong>Règle d'or :</strong> ne partagez jamais de coordonnées personnelles
        (téléphone, email, réseaux sociaux). Les messages concernés sont bloqués
        et peuvent entraîner une restriction de compte.
      </div>

      {sections.map((s) => (
        <section key={s.title} className="mb-6">
          <h2 className="font-semibold text-gray-700 mb-2">{s.title}</h2>
          <ul className="space-y-2">
            {s.items.map((item) => (
              <li key={item} className="bg-white p-4 rounded-xl border border-gray-100 text-sm text-gray-700 flex gap-3">
                <span className="text-teal-600 font-bold">•</span>
                {item}
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="text-xs text-gray-400 mt-8 text-center">
        Relais Diaspora — la diaspora au service du pays, en toute sécurité.
      </p>
    </div>
  );
}
