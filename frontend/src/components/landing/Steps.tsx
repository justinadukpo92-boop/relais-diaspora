import { FileText, Handshake, ShieldCheck } from 'lucide-react';
import Reveal from './Reveal';
import StepsArt from './illustrations/StepsArt';

const STEPS = [
  {
    icon: FileText,
    step: 'Étape 1',
    title: 'Publiez votre besoin',
    text: 'Décrivez le service, votre budget et vos disponibilités. Votre demande devient visible par les intervenants vérifiés.',
  },
  {
    icon: Handshake,
    step: 'Étape 2',
    title: 'Choisissez une offre',
    text: "Les intervenants proposent prix et délai. Vous comparez, échangez dans le chat encadré, puis acceplez l'offre qui vous convient.",
  },
  {
    icon: ShieldCheck,
    step: 'Étape 3',
    title: 'Suivez jusqu’à la remise',
    text: "Payez en séquestre, suivez les étapes, validez la livraison avec le code de remise. Les fonds sont libérés, chacun est protégé.",
  },
];

export default function Steps() {
  return (
    <section id="fonctionnement" className="bg-ivory-50 py-16 lg:py-24" aria-labelledby="fonctionnement-titre">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 id="fonctionnement-titre" className="font-display text-3xl font-semibold text-pine-900 sm:text-4xl">
            Comment ça marche
          </h2>
          <p className="mt-4 text-lg text-mute-600">
            Trois étapes, un cadre clair, zéro zone grise.
          </p>
        </Reveal>

        <Reveal className="mx-auto mt-10 max-w-2xl">
          <StepsArt className="w-full" />
        </Reveal>

        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, step, title, text }) => (
            <Reveal as="li" key={title} className="rounded-2xl border border-pine-900/10 bg-white p-7">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-amber-500 text-ink-900">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-bold uppercase tracking-widest text-pine-800">{step}</span>
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-pine-900">{title}</h3>
              <p className="mt-2 leading-relaxed text-mute-600">{text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
