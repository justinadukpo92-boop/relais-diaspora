import { Link } from 'react-router-dom';
import { CircleHelp } from 'lucide-react';

const COLS = [
  {
    title: 'Plateforme',
    links: [
      { label: 'Solution', href: '#solution' },
      { label: 'Fonctionnement', href: '#fonctionnement' },
      { label: 'Pour qui', href: '#pourqui' },
      { label: 'FAQ', href: '#faq' },
    ],
  },
  {
    title: 'Accès',
    links: [
      { label: 'Se connecter', to: '/login' },
      { label: 'Créer un compte', to: '/register' },
      { label: 'Guide d’utilisation', to: '/aide' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-pine-950 text-ivory-50/80">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-lg font-semibold text-ivory-50">Relais Diaspora</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed">
              La diaspora au service des besoins locaux — mise en relation encadrée,
              paiement séquestré, suivi de bout en bout.
            </p>
            <Link
              to="/aide"
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-amber-500 transition-colors hover:text-amber-600"
            >
              <CircleHelp className="h-4 w-4" aria-hidden="true" />
              Besoin d'aide ? Consultez le guide
            </Link>
          </div>

          {COLS.map((col) => (
            <nav key={col.title} aria-label={`Footer — ${col.title}`}>
              <h2 className="text-sm font-bold uppercase tracking-widest text-ivory-50">{col.title}</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {'to' in link ? (
                      <Link to={link.to} className="transition-colors hover:text-amber-500">
                        {link.label}
                      </Link>
                    ) : (
                      <a href={link.href} className="transition-colors hover:text-amber-500">
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-ivory-50/10 pt-6 text-xs text-ivory-50/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Relais Diaspora — Projet pédagogique Simplon × ADN Golfe 1.</p>
          <p>Données personnelles et conditions d'utilisation — document à finaliser avant livraison.</p>
        </div>
      </div>
    </footer>
  );
}
