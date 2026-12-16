import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, setSession, homeForRole, ApiError, type User } from '../lib/api';

type Step = 'credentials' | 'otp';

export default function Login() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const firstError = (e: unknown): string => {
    if (e instanceof ApiError) {
      const first = e.errors ? Object.values(e.errors)[0]?.[0] : undefined;
      return first ?? e.message;
    }
    return 'Erreur réseau — vérifie que le backend tourne (docker compose up).';
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api<{ message: string; otp?: string }>('/auth/login', {
        method: 'POST',
        auth: false,
        body: { email, password },
      });
      setDevOtp(res.otp ?? null);
      setStep('otp');
    } catch (err) {
      setError(firstError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api<{ token: string; user: User }>('/auth/verify-otp', {
        method: 'POST',
        auth: false,
        body: { email, code },
      });
      setSession(res.token, res.user);
      navigate(homeForRole(res.user.role));
    } catch (err) {
      setError(firstError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Relais Diaspora</h1>
      <p className="text-gray-500 mb-8 text-center">
        {step === 'credentials' ? 'Connectez-vous pour continuer' : 'Entrez le code reçu'}
      </p>

      {error && (
        <div className="w-full max-w-sm mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {step === 'credentials' ? (
        <form onSubmit={handleLogin} className="w-full max-w-sm">
          <input
            type="email"
            placeholder="Adresse email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 mb-4"
          />
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 mb-6"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-600 text-white font-bold py-3 rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Connexion…' : 'Recevoir le code OTP'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerify} className="w-full max-w-sm">
          {devOtp && (
            <div className="w-full p-3 bg-teal-50 border border-teal-200 text-teal-800 rounded-lg text-sm mb-4 text-center">
              Code démo : <span className="font-mono font-bold">{devOtp}</span>
            </div>
          )}
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="Code à 6 chiffres"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 mb-4 text-center text-2xl tracking-[0.5em] font-mono"
          />
          <button
            type="submit"
            disabled={loading || code.length !== 6}
            className="w-full bg-teal-600 text-white font-bold py-3 rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Vérification…' : 'Se connecter'}
          </button>
          <button
            type="button"
            onClick={() => { setStep('credentials'); setCode(''); setError(null); }}
            className="w-full mt-3 text-sm text-gray-500 underline"
          >
            ← Retour
          </button>
        </form>
      )}

      <p className="text-xs text-gray-400 mt-8">Comptes démo : client@relais.demo / intervenant@relais.demo — mdp : password</p>

      {/* Quick demo login buttons */}
      <div className="mt-4 space-y-2">
        <button
          type="button"
          onClick={() => { setEmail('intervenant@relais.demo'); setPassword('password'); }}
          className="w-full text-xs bg-gray-100 text-gray-600 py-2 rounded hover:bg-gray-200 transition"
        >
          Remplir intervenant demo
        </button>
        <button
          type="button"
          onClick={() => { setEmail('client@relais.demo'); setPassword('password'); }}
          className="w-full text-xs bg-gray-100 text-gray-600 py-2 rounded hover:bg-gray-200 transition"
        >
          Remplir client demo
        </button>
      </div>
    </div>
  );
}
