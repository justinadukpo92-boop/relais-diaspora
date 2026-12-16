import { NavLink } from 'react-router-dom';
import type { User } from '../lib/api';

interface Props {
  role: User['role'];
  active: 'home' | 'missions' | 'profits' | 'profile';
}

export default function BottomNavigation({ role, active }: Props) {
  const homePath = role === 'intervenant' ? '/intervenant' : '/home';
  const homeLabel = role === 'intervenant' ? 'Disponibles' : 'Accueil';
  const links = [
    { key: 'home', path: homePath, label: homeLabel, icon: 'home' },
    { key: 'missions', path: '/missions', label: 'Mes missions', icon: 'assignment' },
    { key: 'profits', path: '/profits', label: 'Revenus', icon: 'account_balance_wallet' },
    { key: 'profile', path: '/profil', label: 'Profil', icon: 'person' },
  ] as const;

  return (
    <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 z-30 border-t border-white/70 bg-white/90 shadow-[0_-8px_30px_rgba(20,54,46,0.08)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-xl justify-around px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2">
        {links.map((link) => (
          <NavLink
            key={link.key}
            to={link.path}
            aria-current={active === link.key ? 'page' : undefined}
            className={`flex min-w-20 flex-col items-center rounded-2xl px-4 py-1.5 transition ${
              active === link.key ? 'bg-[#eaf5ef] text-[#116b61]' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <span className="material-symbols-outlined">{link.icon}</span>
            <span className="mt-1 text-[10px]">{link.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
