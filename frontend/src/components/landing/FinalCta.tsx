import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Reveal from './Reveal';

export default function FinalCta() {
  return (
    <section className="bg-pine-900 py-16 lg:py-24" aria-labelledby="cta-titre">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <Reveal>
          <p className="mb-4 flex items-center justify-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-amber-500">
            <span className="h-px w-8 bg-amber-500" aria-hidden="true" />
            Prêt à commencer ?
            <span className="h-px w-8 bg-amber-500" aria-hidden="true" />
          </p>
          <h2 id="cta-titre" className="font-display text-3xl font-semibold text-ivory-50 sm:text-4xl">
            Un besoin à confier ? Une compétence à partager ?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-ivory-50/75">
            Rejoignez Relais Diaspora : la première mission prend moins de cinq minutes
            à publier.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-7 py-3.5 font-display font-semibold text-ink-900 transition-colors hover:bg-amber-600"
            >
              Créer un compte
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center rounded-xl border-2 border-ivory-50/40 px-7 py-3.5 font-display font-semibold text-ivory-50 transition-colors hover:border-ivory-50 hover:bg-pine-800"
            >
              J'ai déjà un compte
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
