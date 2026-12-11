import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';

const NAV = [
  { href: '#services', label: 'Services' },
  { href: '#securite', label: 'Sécurité' },
  { href: '#fonctionnement', label: 'Fonctionnement' },
  { href: '#pourqui', label: 'Pour qui' },
  { href: '#faq', label: 'FAQ' },
];

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 font-display text-lg font-semibold text-ivory-50" aria-label="Relais Diaspora — accueil">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="7" fill="#E8A33D" />
        <path d="M8 20.5c2.5-1 5-1 7.5.5s5 1.5 8.5 0" fill="none" stroke="#0F3D3E" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="9.5" cy="11.5" r="3" fill="#0F3D3E" />
        <circle cx="22.5" cy="11.5" r="3" fill="#0F3D3E" />
        <path d="M12.5 10.2 19.5 10.2" stroke="#0F3D3E" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      Relais Diaspora
    </Link>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled
          ? 'border-pine-900/10 bg-pine-900/95 shadow-lg shadow-pine-950/20 backdrop-blur-md'
          : 'border-transparent bg-pine-900'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />

        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-sm font-medium">
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="relative text-ivory-50/75 transition-colors after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-amber-500 after:transition-all hover:text-ivory-50 hover:after:w-full"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/login"
            className="rounded-full px-4 py-2 text-sm font-semibold text-ivory-50/85 transition-colors hover:text-amber-500"
          >
            Se connecter
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-5 py-2.5 text-sm font-semibold text-ink-900 transition-all hover:-translate-y-0.5 hover:bg-amber-600 hover:shadow-lg hover:shadow-amber-500/25"
          >
            Créer un compte
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg p-2 text-ivory-50 lg:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <nav id="menu-mobile" aria-label="Navigation mobile" className="border-t border-ivory-50/10 bg-pine-900 px-4 pb-5 pt-2 lg:hidden">
          <ul className="flex flex-col">
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="block rounded-lg px-3 py-3 text-base font-medium text-ivory-50/85 transition-colors hover:bg-pine-800 hover:text-amber-500"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li className="mt-3 grid grid-cols-2 gap-3">
              <Link
                to="/login"
                className="rounded-full border border-ivory-50/30 px-4 py-2.5 text-center text-sm font-semibold text-ivory-50"
                onClick={() => setOpen(false)}
              >
                Se connecter
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-amber-500 px-4 py-2.5 text-center text-sm font-semibold text-ink-900"
                onClick={() => setOpen(false)}
              >
                Créer un compte
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
