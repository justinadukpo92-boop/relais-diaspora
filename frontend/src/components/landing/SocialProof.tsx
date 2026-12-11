import { Layers, CheckCheck, EyeOff, Vault } from 'lucide-react';
import Reveal from './Reveal';
import Eyebrow from './Eyebrow';

/**
 * Section « Nos engagements » — chiffres structurels RÉELS du produit
 * (pas de métriques de traction inventées : missions réalisées, avis,
 * témoignages seront ajoutés quand les données existeront).
 */
const FACTS = [
  {
    icon: Layers,
    value: '4',
    label: 'types de demandes',
    text: 'Courses, services à la personne, maison et construction.',
  },
  {
    icon: CheckCheck,
    value: '2',
    label: 'confirmations pour clôturer',
    text: 'Client et intervenant valident la remise — ou un responsable arbitre.',
  },
  {
    icon: EyeOff,
    value: '0',
    label: 'coordonnée exposée',
    text: 'Téléphone, email et réseaux sociaux bloqués dans le chat.',
  },
  {
    icon: Vault,
    value: '100 %',
    label: 'des fonds séquestrés',
    text: "Le paiement n'est libéré qu'après la remise effective du service.",
  },
];

export default function SocialProof() {
  return (
    <section className="bg-pine-900 py-20 text-ivory-50 lg:py-24" aria-labelledby="engagements-titre">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow tone="light">Nos engagements</Eyebrow>
          <h2 id="engagements-titre" className="font-display text-3xl font-semibold tracking-tight text-ivory-50 sm:text-4xl">
            La confiance par conception
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-ivory-50/70">
            Pas de promesses invérifiables : voici ce que la plateforme garantit,
            techniquement, à chaque mission.
          </p>
        </Reveal>

        <dl className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map(({ icon: Icon, value, label, text }) => (
            <Reveal key={label} as="div" className="rounded-2xl border border-ivory-50/10 bg-pine-950/50 p-7 text-center">
              <Icon className="mx-auto h-6 w-6 text-amber-500" aria-hidden="true" />
              <dt className="sr-only">{label}</dt>
              <dd className="mt-4 font-display text-4xl font-semibold text-amber-500">{value}</dd>
              <dd className="mt-1 text-sm font-semibold text-ivory-50">{label}</dd>
              <dd className="mt-3 text-sm leading-relaxed text-ivory-50/60">{text}</dd>
            </Reveal>
          ))}
        </dl>

        <Reveal className="mt-10 text-center">
          <p className="text-sm text-ivory-50/50">
            Chiffres d'usage et témoignages nominaux publiés après validation des retours réels.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
