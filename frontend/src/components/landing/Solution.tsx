import { MapPin, MessagesSquare, ClipboardCheck, Wallet } from 'lucide-react';
import Reveal from './Reveal';
import Eyebrow from './Eyebrow';
import Photo from './Photo';

const POINTS = [
  {
    icon: MapPin,
    title: 'Ancrés sur le terrain',
    text: 'Chaque intervenant connaît sa ville, ses administrations et ses réseaux. Vous gardez le contrôle à chaque étape.',
  },
  {
    icon: MessagesSquare,
    title: 'Échanges encadrés',
    text: 'Chat et suivi dans la plateforme : les coordonnées personnelles sont bloquées automatiquement.',
  },
  {
    icon: ClipboardCheck,
    title: 'Preuves de remise',
    text: 'Étapes tracées, compte rendu et code de remise pour confirmer la livraison du service.',
  },
  {
    icon: Wallet,
    title: 'Paiement séquestré',
    text: "Le montant est bloqué jusqu'à la remise effective, puis libéré — ou remboursé en cas d'annulation.",
  },
];

export default function Solution() {
  return (
    <section id="solution" className="bg-ivory-50 py-20 lg:py-28" aria-labelledby="solution-titre">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <Photo
              src="/images/solution.webp"
              alt="Une commerçante sur un marché africain — des intervenants locaux vérifiés, sur le terrain et à votre écoute"
              width="1200"
              height="800"
              className="mx-auto w-full max-w-md rounded-3xl object-cover shadow-xl shadow-pine-950/15 ring-1 ring-pine-900/10 lg:max-w-none"
            />
          </Reveal>
          <div>
            <Reveal>
              <Eyebrow>Notre solution</Eyebrow>
              <h2 id="solution-titre" className="font-display text-3xl font-semibold tracking-tight text-pine-900 sm:text-4xl">
                Des agents vérifiés, une plateforme qui encadre
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-mute-600">
                Relais Diaspora n'est pas une place de marché libre : c'est un
                service accompagné qui prend en charge la mise en relation,
                le paiement et le suivi.
              </p>
            </Reveal>
            <ul className="mt-9 space-y-6">
              {POINTS.map(({ icon: Icon, title, text }) => (
                <Reveal as="li" key={title} className="flex gap-4">
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-pine-900/10 bg-white text-pine-800">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display font-semibold text-pine-900">{title}</h3>
                    <p className="mt-1 leading-relaxed text-mute-600">{text}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
