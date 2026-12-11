import Reveal from './Reveal';
import Eyebrow from './Eyebrow';

const FAQS = [
  {
    q: 'Qui peut utiliser Relais Diaspora ?',
    a: 'Toute personne de la diaspora souhaitant faire réaliser un service dans son pays d’origine, et tout intervenant local dont le profil est validé par l’équipe. Les clients sont actifs dès l’inscription ; les intervenants sont vérifiés avant de pouvoir proposer.',
  },
  {
    q: 'Comment mon paiement est-il protégé ?',
    a: 'Le montant convenu est séquestré à l’acceptation de l’offre. Il n’est libéré à l’intervenant qu’après confirmation de la remise du service via un code de remise. En cas d’annulation anticipée, les fonds sont remboursés.',
  },
  {
    q: 'Puis-je échanger directement avec l’intervenant ?',
    a: 'Oui, via le chat intégré à la mission. Pour la sécurité des deux parties, le partage de coordonnées personnelles (téléphone, email, réseaux sociaux) est automatiquement bloqué et signalé à l’équipe.',
  },
  {
    q: 'Que se passe-t-il en cas de litige ?',
    a: 'Chaque partie peut ouvrir un litige depuis le suivi de mission. Un responsable examine le dossier (échanges, étapes, preuves) et statue : libération des fonds, remboursement partiel ou total.',
  },
  {
    q: 'Combien coûte la plateforme ?',
    a: 'La publication d’une demande est gratuite. Des frais de service peuvent s’appliquer à la transaction — les conditions exactes sont précisées avant chaque paiement.',
  },
];

export default function Faq() {
  return (
    <section id="faq" className="bg-white py-16 lg:py-24" aria-labelledby="faq-titre">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Reveal className="text-center">
          <Eyebrow>Questions fréquentes</Eyebrow>
          <h2 id="faq-titre" className="font-display text-3xl font-semibold text-pine-900 sm:text-4xl">
            Questions fréquentes
          </h2>
        </Reveal>
        <div className="mt-10 space-y-4">
          {FAQS.map(({ q, a }) => (
            <Reveal key={q} as="details" className="group rounded-xl border border-pine-900/10 bg-ivory-50 open:bg-white">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-display font-semibold text-pine-900 [&::-webkit-details-marker]:hidden">
                {q}
                <span
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pine-900 text-amber-500 transition-transform group-open:rotate-45"
                  aria-hidden="true"
                >
                  +
                </span>
              </summary>
              <p className="px-6 pb-6 leading-relaxed text-mute-600">{a}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
