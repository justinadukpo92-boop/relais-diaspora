import { EyeOff, ScanSearch, Wallet, WifiOff } from 'lucide-react';
import Reveal from './Reveal';
import Eyebrow from './Eyebrow';
import Photo from './Photo';

const GUARANTEES = [
  {
    icon: EyeOff,
    title: 'Coordonnées protégées',
    text: 'Aucun numéro ni email n’est visible : les échanges passent par le chat de la mission.',
  },
  {
    icon: ScanSearch,
    title: 'Détection automatique',
    text: 'Les demandes de coordonnées externes sont bloquées et signalées à l’équipe.',
  },
  {
    icon: Wallet,
    title: 'Paiement sans double effet',
    text: 'Séquestre unique, webhook signé, idempotence : un paiement ne peut pas être débité deux fois.',
  },
  {
    icon: WifiOff,
    title: 'Pensée pour le terrain',
    text: 'Application installable (PWA) : les pages consultées restent accessibles hors connexion.',
  },
];

export default function Security() {
  return (
    <section id="securite" className="bg-pine-900 py-20 text-ivory-50 lg:py-28" aria-labelledby="securite-titre">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <Reveal>
              <Eyebrow tone="light">Sécurité &amp; confiance</Eyebrow>
              <h2 id="securite-titre" className="font-display text-3xl font-semibold tracking-tight text-ivory-50 sm:text-4xl">
                Chaque échange est protégé par conception
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-ivory-50/70">
                La plateforme a été pensée pour empêcher les fraudes et les
                contournements — pas pour les détecter après coup.
              </p>
            </Reveal>
            <Reveal className="mt-8">
              <p className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-5 text-sm leading-relaxed text-ivory-50/85">
                <strong className="font-semibold text-amber-500">Règle d'or :</strong>{' '}
                toute tentative de contourner la plateforme (partage de
                téléphone, email, réseaux sociaux) est bloquée et tracée.
              </p>
            </Reveal>
          </div>

          <div>
            <Reveal>
              <Photo
                src="/images/payment.webp"
                alt="Un paiement mobile sans contact — chaque transaction est séquestrée jusqu'à la remise du service"
                width="1200"
                height="800"
                className="mb-5 aspect-[3/2] w-full rounded-2xl object-cover ring-1 ring-ivory-50/15"
              />
            </Reveal>
            <ul className="grid gap-4 sm:grid-cols-2">
            {GUARANTEES.map(({ icon: Icon, title, text }) => (
              <Reveal
                as="li"
                key={title}
                className="rounded-2xl border border-ivory-50/10 bg-pine-950/50 p-6 transition-colors hover:border-amber-500/40"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-amber-500 text-ink-900">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display font-semibold text-ivory-50">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ivory-50/65">{text}</p>
              </Reveal>
            ))}
          </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
