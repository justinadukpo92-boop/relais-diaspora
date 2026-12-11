import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, BadgeCheck, MessagesSquare, WifiOff } from 'lucide-react';
import Photo from './Photo';

const TRUST = [
  { icon: ShieldCheck, label: 'Paiement séquestré' },
  { icon: BadgeCheck, label: 'Intervenants vérifiés' },
  { icon: MessagesSquare, label: 'Échanges protégés' },
  { icon: WifiOff, label: 'Mode hors connexion' },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-ivory-50">
      {/* Halo décoratif discret */}
      <div
        className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-amber-500/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-52 top-1/3 h-[28rem] w-[28rem] rounded-full bg-pine-700/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-14 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-20 lg:pt-24">
        {/* Above the fold : pas d'animation au scroll (LCP) */}
        <div>
          <p className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-pine-900/10 bg-white px-4 py-2 text-xs font-semibold text-pine-800 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-500 opacity-60" aria-hidden="true" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
            </span>
            Diaspora &amp; Afrique de l'Ouest — paiement en FCFA
          </p>

          <h1 className="font-display text-[2.6rem] font-semibold leading-[1.08] tracking-tight text-pine-900 sm:text-6xl">
            Vos démarches au pays,
            <span className="relative mt-1 block text-pine-800">
              sans prendre l'avion.
              <svg
                viewBox="0 0 320 14"
                className="absolute -bottom-2 left-0 w-full text-amber-500"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M2 10 C 60 2, 140 2, 200 8 S 300 12, 318 6" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" opacity="0.55" />
              </svg>
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-relaxed text-mute-600">
            Publiez un besoin, recevez les offres d'intervenants locaux vérifiés et
            suivez chaque étape — du premier message à la remise effective du service.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/register?role=client"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-7 py-4 font-display font-semibold text-ink-900 shadow-lg shadow-amber-500/30 transition-all hover:-translate-y-0.5 hover:bg-amber-600 hover:shadow-xl hover:shadow-amber-500/40"
            >
              Devenir utilisateur
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link
              to="/register?role=intervenant"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-pine-900/15 bg-white px-7 py-4 font-display font-semibold text-pine-900 transition-all hover:-translate-y-0.5 hover:border-pine-900 hover:bg-pine-900 hover:text-ivory-50"
            >
              Devenir intervenant
            </Link>
          </div>

          <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-pine-900/10 pt-6 sm:grid-cols-4" aria-label="Garanties de la plateforme">
            {TRUST.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-[13px] font-medium text-ink-900">
                <Icon className="h-4.5 w-4.5 shrink-0 text-pine-800" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <Photo
            src="/images/hero.webp"
            alt="Une mère et sa fille en visioconférence — la diaspora garde le lien avec ses proches"
            width="1400"
            height="933"
            loading="eager"
            fetchPriority="high"
            srcSet="/images/hero-800.webp 800w, /images/hero-1200.webp 1200w, /images/hero.webp 1400w"
            sizes="(min-width: 1024px) 580px, 100vw"
            className="h-auto w-full rounded-3xl object-cover shadow-2xl shadow-pine-950/25 ring-1 ring-pine-900/10"
          />
        </div>
      </div>
    </section>
  );
}
