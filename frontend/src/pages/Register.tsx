import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import { UserPlus, ArrowLeft } from 'lucide-react';

type Role = 'client' | 'intervenant';

const inputCls =
  'w-full rounded-lg border border-ink-900/15 bg-white px-4 py-2.5 text-ink-900 placeholder:text-mute-600/60 focus:border-pine-800 focus:outline-none focus:ring-2 focus:ring-pine-800/20';
const labelCls = 'mb-1.5 block text-sm font-semibold text-ink-900';

export default function Register() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState<Role>(params.get('role') === 'intervenant' ? 'intervenant' : 'client');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api('/auth/register', {
        method: 'POST',
        auth: false,
        body: { ...form, role },
      });
      setDone(true);
    } catch (err) {
      if (err instanceof ApiError) {
        const first = err.errors ? Object.values(err.errors)[0]?.[0] : undefined;
        setError(first ?? err.message);
      } else {
        setError('Erreur réseau — vérifie que le backend tourne (docker compose up).');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory-50 px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-mute-600 hover:text-pine-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour à l'accueil
        </Link>

        <div className="rounded-2xl border border-ink-900/10 bg-white p-8 shadow-sm">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-pine-900 text-amber-500">
            <UserPlus className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-semibold text-pine-900">Créer un compte</h1>
          <p className="mt-1 text-sm text-mute-600">
            Rejoignez la diaspora ou le réseau d'intervenants locaux.
          </p>

          {done ? (
            <div className="mt-6 rounded-xl bg-ivory-100 p-5 text-sm text-ink-900" role="status">
              <p className="font-semibold">Compte créé avec succès.</p>
              <p className="mt-1 text-mute-600">
                {role === 'intervenant'
                  ? 'Votre profil sera examiné par l’équipe avant activation.'
                  : 'Vous pouvez maintenant vous connecter.'}
              </p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="mt-4 w-full rounded-lg bg-pine-900 px-4 py-2.5 font-semibold text-ivory-50 hover:bg-pine-800"
              >
                Se connecter
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4" noValidate={false}>
              <fieldset>
                <legend className={labelCls}>Je rejoins en tant que</legend>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      { value: 'client', label: 'Utilisateur', hint: 'Je confie un besoin' },
                      { value: 'intervenant', label: 'Intervenant', hint: 'Je propose mes services' },
                    ] as const
                  ).map((r) => (
                    <label
                      key={r.value}
                      className={`cursor-pointer rounded-xl border-2 px-4 py-3 text-center transition-colors ${
                        role === r.value
                          ? 'border-pine-900 bg-ivory-100'
                          : 'border-ink-900/10 hover:border-pine-900/30'
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={r.value}
                        checked={role === r.value}
                        onChange={() => setRole(r.value)}
                        className="sr-only"
                      />
                      <span className="block font-semibold text-ink-900">{r.label}</span>
                      <span className="mt-0.5 block text-xs text-mute-600">{r.hint}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div>
                <label htmlFor="reg-name" className={labelCls}>Nom complet</label>
                <input id="reg-name" className={inputCls} value={form.name} onChange={set('name')} required minLength={2} autoComplete="name" />
              </div>
              <div>
                <label htmlFor="reg-email" className={labelCls}>Email</label>
                <input id="reg-email" type="email" className={inputCls} value={form.email} onChange={set('email')} required autoComplete="email" />
              </div>
              <div>
                <label htmlFor="reg-phone" className={labelCls}>Téléphone</label>
                <input id="reg-phone" type="tel" className={inputCls} value={form.phone} onChange={set('phone')} required placeholder="+228 90 00 00 00" autoComplete="tel" />
              </div>
              <div>
                <label htmlFor="reg-password" className={labelCls}>Mot de passe</label>
                <input id="reg-password" type="password" className={inputCls} value={form.password} onChange={set('password')} required minLength={8} autoComplete="new-password" />
              </div>

              {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-amber-500 px-4 py-3 font-display font-semibold text-ink-900 transition-colors hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Création…' : 'Créer mon compte'}
              </button>
            </form>
          )}
        </div>

        <p className="mt-4 text-center text-sm text-mute-600">
          Déjà inscrit ?{' '}
          <Link to="/login" className="font-semibold text-pine-900 underline-offset-2 hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
