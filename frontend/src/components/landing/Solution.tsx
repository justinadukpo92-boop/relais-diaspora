import { ShieldCheck, BadgeCheck, MessagesSquare, Star } from 'lucide-react';
import Reveal from './Reveal';
import SolutionArt from './illustrations/SolutionArt';

const BENEFITS = [
  {
    icon: BadgeCheck,
    title: 'Intervenants vérifiés',
    text: 'Chaque intervenant est contrôlé par un responsable avant de pouvoir proposer ses services.',
  },
  {
    icon: MessagesSquare,
    title: 'Échanges encadrés',
    text: 'Le chat reste dans la plateforme : coordonnées personnelles bloquées automatiquement pour protéger les deux parties.',
  },
  {
    icon: ShieldCheck,
    title: 'Paiement séquestré',
    text: "Le montant est bloqué jusqu'à la remise effective du service, puis libéré à l'intervenant — ou remboursé en cas d'annulation.",
  },
  {
    icon: Star,
    title: 'Suivi et avis',
    text: 'Étapes visibles en temps réel, code de remise pour confirmer la livraison, litiges arbitrés et avis vérifiés.',
  },
];

export default function Solution() {
  return (
    <section id="solution" className="bg-white py-16 lg:py-24" aria-labelledby="solution-titre">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Reveal>
              <h2 id="solution-titre" className="font-display text-3xl font-semibold text-pine-900 sm:text-4xl">
                Une plateforme, pas une annonce
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-mute-600">
                Relais Diaspora n'est pas une place de marché libre : c'est un service
                accompagné qui prend en charge la mise en relation, le paiement et le suivi.
              </p>
            </Reveal>
            <ul className="mt-8 space-y-5">
              {BENEFITS.map(({ icon: Icon, title, text }) => (
                <Reveal as="li" key={title} className="flex gap-4">
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ivory-100 text-pine-800">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display font-semibold text-pine-900">{title}</h3>
                    <p className="mt-1 text-mute-600">{text}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
          <Reveal className="mx-auto w-full max-w-md lg:max-w-none">
            <SolutionArt className="w-full" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
