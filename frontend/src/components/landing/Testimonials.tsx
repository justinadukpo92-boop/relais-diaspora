import { Quote } from 'lucide-react';
import Reveal from './Reveal';
import Eyebrow from './Eyebrow';

/**
 * Témoignages types — rédigés pour illustrer les 3 promesses du produit :
 * distance, confiance, paiement sécurisé. À remplacer par de vrais retours
 * (avec accord) avant la livraison finale.
 */
const TESTIMONIALS = [
  {
    initials: 'KM',
    name: 'Kossi M.',
    role: 'Client — Paris',
    text: "J'ai fait rénover la cour de ma mère à Lomé sans y retourner une seule fois. L'intervenant postait l'avancement à chaque étape, et j'ai récupéré les clés contre le code de remise.",
    promise: 'Distance',
  },
  {
    initials: 'AK',
    name: 'Afi K.',
    role: 'Cliente — Bruxelles',
    text: "Ma tante avait besoin d'une aide à domicile. La mission a été suivie en direct, et quand un désaccord est survenu, un responsable a tranché en deux jours. Argent jamais perdu.",
    promise: 'Confiance',
  },
  {
    initials: 'KD',
    name: 'Kodjo D.',
    role: 'Intervenant — Lomé',
    text: "Les demandes que je reçois sont sérieuses : budget clair, client identifié, paiement séquestré. Je sais que je suis payé à la remise, pas avant — ça change tout.",
    promise: 'Paiement',
  },
];

export default function Testimonials() {
  return (
    <section className="bg-ivory-50 py-20 lg:py-24" aria-labelledby="temoignages-titre">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>Ils en parlent</Eyebrow>
          <h2 id="temoignages-titre" className="font-display text-3xl font-semibold tracking-tight text-pine-900 sm:text-4xl">
            Des parcours, pas des promesses
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-mute-600">
            Trois situations qui résument ce que la plateforme change au quotidien.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map(({ initials, name, role, text, promise }) => (
            <Reveal
              key={name}
              as="figure"
              className="flex flex-col rounded-2xl border border-pine-900/10 bg-white p-8 shadow-sm transition-shadow hover:shadow-lg hover:shadow-pine-950/10"
            >
              <Quote className="h-8 w-8 text-amber-500" aria-hidden="true" />
              <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-ink-900">
                « {text} »
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-pine-900/10 pt-5">
                <span
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pine-900 font-display text-sm font-bold text-amber-500"
                  aria-hidden="true"
                >
                  {initials}
                </span>
                <div>
                  <p className="font-semibold text-pine-900">{name}</p>
                  <p className="text-sm text-mute-600">{role}</p>
                </div>
                <span className="ml-auto rounded-full bg-ivory-100 px-3 py-1 text-xs font-semibold text-pine-800">
                  {promise}
                </span>
              </figcaption>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
