import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, BadgeCheck, MessagesSquare } from 'lucide-react';
import HeroArt from './illustrations/HeroArt';

const TRUST = [
  { icon: ShieldCheck, label: 'Paiement séquestré' },
  { icon: BadgeCheck, label: 'Intervenants vérifiés' },
  { icon: MessagesSquare, label: 'Échanges encadrés' },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-ivory-50">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:pb-24 lg:pt-20">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-pine-900/15 bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-pine-800">
            <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
            Plateforme de mise en relation
          </p>
          <h1 className="font-display text-4xl font-semibold leading-tight text-pine-900 sm:text-5xl lg:text-[3.25rem]">
            La diaspora au service des besoins locaux
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-mute-600">
            Publiez un besoin, recevez des offres d'intervenants locaux vérifiés et suivez
            chaque étape — avec un paiement séquestré jusqu'à la remise effective du service.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/register?role=client"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3.5 font-display font-semibold text-ink-900 shadow-sm transition-colors hover:bg-amber-600"
            >
              Devenir utilisateur
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/register?role=intervenant"
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-pine-900 px-6 py-3.5 font-display font-semibold text-pine-900 transition-colors hover:bg-pine-900 hover:text-ivory-50"
            >
              Devenir intervenant
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3" aria-label="Garanties de la plateforme">
            {TRUST.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-sm font-medium text-ink-900">
                <Icon className="h-5 w-5 text-pine-800" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <HeroArt className="mx-auto w-full max-w-md lg:max-w-none" />
      </div>
    </section>
  );
}
