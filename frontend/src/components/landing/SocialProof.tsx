import { Quote, BarChart3 } from 'lucide-react';
import Reveal from './Reveal';

/**
 * Section « Ils nous font confiance » — fusion temporaire Impact + Témoignages.
 * Les contenus sont des placeholders explicites en attendant les vraies données.
 * À scinder en deux sections quand les chiffres et témoignages seront fournis.
 */
export default function SocialProof() {
  return (
    <section className="bg-ivory-100 py-16 lg:py-24" aria-labelledby="confiance-titre">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 id="confiance-titre" className="font-display text-3xl font-semibold text-pine-900 sm:text-4xl">
            Ils nous font confiance
          </h2>
          <p className="mt-4 text-lg text-mute-600">
            Des chiffres et des retours d'expérience documentés seront publiés ici.
          </p>
        </Reveal>

        {/* Placeholders — aucune donnée fictive */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <Reveal as="article" className="rounded-2xl border-2 border-dashed border-pine-900/20 bg-white p-7 text-center">
            <BarChart3 className="mx-auto h-8 w-8 text-pine-800" aria-hidden="true" />
            <p className="mt-4 font-display font-semibold text-pine-900">Chiffres clés</p>
            <p className="mt-2 text-sm text-mute-600">
              En attente de données validées — missions réalisées, pays couverts,
              délai moyen de mise en relation.
            </p>
            <p className="mt-3 inline-block rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-700">
              Placeholder
            </p>
          </Reveal>

          {[1, 2].map((n) => (
            <Reveal key={n} as="article" className="rounded-2xl border-2 border-dashed border-pine-900/20 bg-white p-7">
              <Quote className="h-8 w-8 text-pine-800" aria-hidden="true" />
              <p className="mt-4 text-mute-600">
                Témoignage {n} — en attente d'un retour réel, avec accord explicite
                de la personne concernée.
              </p>
              <p className="mt-3 inline-block rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-700">
                Placeholder
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
