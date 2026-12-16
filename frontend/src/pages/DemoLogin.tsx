import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { setSession, homeForRole, type User } from '../lib/api';

// Demo user pour tests rapides
const DEMO_USER: User = {
  id: 1,
  name: 'Intervenant Demo',
  email: 'intervenant@relais.demo',
  phone: '+22899000000',
  role: 'intervenant',
  status: 'active',
};

export default function DemoLogin() {
  const navigate = useNavigate();

  useEffect(() => {
    // Auto-login direct
    setSession('demo-token-' + Date.now(), DEMO_USER);
    navigate(homeForRole(DEMO_USER.role));
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-teal-50 to-emerald-50">
      <div className="text-center">
        <span className="material-symbols-outlined text-6xl text-teal-600 animate-spin">refresh</span>
        <p className="mt-4 text-gray-600">Connexion automatique en cours...</p>
      </div>
    </div>
  );
}
