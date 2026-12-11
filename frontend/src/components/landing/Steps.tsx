import { FileText, UserCheck, MessagesSquare, BadgeCheck } from 'lucide-react';
import Reveal from './Reveal';
import Eyebrow from './Eyebrow';
import Photo from './Photo';

const STEPS = [
  {
    icon: FileText,
    title: 'Créez la demande',
    text: 'Choisissez le type de service, décrivez le besoin, fixez budget et délai.',
  },
  {
    icon: UserCheck,
    title: 'Un intervenant accepte',
    text: 'Les profils vérifiés font des offres : prix, délai, proposition. Vous choisissez.',
  },
  {
    icon: MessagesSquare,
    title: 'Échangez en sécurité',
    text: 'Chat et appels intégrés, sans jamais exposer vos coordonnées personnelles.',
  },
  {
    icon: BadgeCheck,
    title: 'Payez en confiance',
    text: 'Clôture après double confirmation ou arbitrage d’un responsable en cas de litige.',
  },
];

export default function Steps() {
  return (
    <section id="fonctionnement" className="bg-ivory-50 py-20 lg:py-28" aria-labelledby="fonctionnement-titre">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>Fonctionnement</Eyebrow>
          <h2 id="fonctionnement-titre" className="font-display text-3xl font-semibold tracking-tight text-pine-900 sm:text-4xl">
            Comment ça marche
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-mute-600">
            Quatre étapes simples, de la demande au paiement — avec un cadre clair à chaque tour.
          </p>
        </Reveal>

        <Reveal className="mx-auto mt-12 max-w-2xl">
          <Photo
            src="/images/steps.webp"
            alt="Un ouvrier casqué sur un chantier — chaque étape du service est suivie et documentée"
            width="1200"
            height="800"
            className="w-full rounded-3xl object-cover shadow-xl shadow-pine-950/15 ring-1 ring-pine-900/10"
          />
        </Reveal>

        <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <Reveal as="li" key={title} className="relative rounded-2xl border border-pine-900/10 bg-white p-7">
              <div className="flex items-center gap-3">
                <span className="font-display text-3xl font-semibold text-amber-500/70" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-ivory-100 text-pine-800">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-pine-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mute-600">{text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
