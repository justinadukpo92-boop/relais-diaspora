import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';

const NAV = [
  { href: '#solution', label: 'Solution' },
  { href: '#fonctionnement', label: 'Fonctionnement' },
  { href: '#pourqui', label: 'Pour qui' },
  { href: '#faq', label: 'FAQ' },
];

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-display font-semibold text-lg text-ivory-50">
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

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 bg-pine-900 text-ivory-50 shadow-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />

        <nav aria-label="Navigation principale" className="hidden md:block">
          <ul className="flex items-center gap-7 text-sm font-medium">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-ivory-50/80 transition-colors hover:text-amber-500">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/login"
            className="rounded-lg px-4 py-2 text-sm font-semibold text-ivory-50 transition-colors hover:text-amber-500"
          >
            Se connecter
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-ink-900 transition-colors hover:bg-amber-600"
          >
            Commencer
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg p-2 text-ivory-50 md:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <nav id="menu-mobile" aria-label="Navigation mobile" className="border-t border-ivory-50/10 px-4 pb-4 pt-2 md:hidden">
          <ul className="flex flex-col gap-1 text-sm font-medium">
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="block rounded-lg px-3 py-2.5 text-ivory-50/85 hover:bg-pine-800 hover:text-amber-500"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li className="mt-2 flex gap-3">
              <Link
                to="/login"
                className="flex-1 rounded-lg border border-ivory-50/30 px-4 py-2.5 text-center text-ivory-50"
                onClick={() => setOpen(false)}
              >
                Se connecter
              </Link>
              <Link
                to="/register"
                className="flex-1 rounded-lg bg-amber-500 px-4 py-2.5 text-center font-semibold text-ink-900"
                onClick={() => setOpen(false)}
              >
                Commencer
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
