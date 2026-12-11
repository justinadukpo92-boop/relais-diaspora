import { Link } from 'react-router-dom';
import { Plane, Home } from 'lucide-react';
import Reveal from './Reveal';
import Eyebrow from './Eyebrow';

const AUDIENCES = [
  {
    icon: Plane,
    tag: 'Vous êtes de la diaspora',
    title: 'Agissez à distance, en toute confiance',
    points: [
      'Publiez un besoin en quelques minutes, où que vous soyez',
      'Recevez des offres détaillées : prix, délai, profil vérifié',
      'Payez en séquestre : les fonds ne partent qu’à la livraison confirmée',
      'Réglez un litige si besoin, avec un arbitrage par l’équipe',
    ],
    cta: { to: '/register?role=client', label: 'Publier un besoin' },
  },
  {
    icon: Home,
    tag: 'Vous êtes intervenant local',
    title: 'Développez votre activité, sereinement',
    points: [
      'Faites valider votre profil par l’équipe avant de proposer',
      'Recevez des demandes qualifiées, proches de chez vous',
      'Échangez via un chat encadré, sans exposer vos coordonnées',
      'Soyez payé à la remise effective, avis et réputation à la clé',
    ],
    cta: { to: '/register?role=intervenant', label: 'Rejoindre le réseau' },
  },
];

export default function Audiences() {
  return (
    <section id="pourqui" className="bg-white py-16 lg:py-24" aria-labelledby="pourqui-titre">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>Pour qui</Eyebrow>
          <h2 id="pourqui-titre" className="font-display text-3xl font-semibold text-pine-900 sm:text-4xl">
            Penser pour les deux côtés
          </h2>
          <p className="mt-4 text-lg text-mute-600">
            Une plateforme qui sert autant celui qui confie que celui qui agit.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {AUDIENCES.map(({ icon: Icon, tag, title, points, cta }) => (
            <Reveal key={tag} as="article" className="flex flex-col rounded-2xl border border-pine-900/10 bg-ivory-50 p-8">
              <div className="flex items-center gap-4">
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-pine-900 text-amber-500">
                  <Icon className="h-7 w-7" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-pine-800">{tag}</p>
                  <h3 className="font-display text-xl font-semibold text-pine-900">{title}</h3>
                </div>
              </div>
              <ul className="mt-6 flex-1 space-y-3">
                {points.map((point) => (
                  <li key={point} className="flex gap-3 text-mute-600">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
              <Link
                to={cta.to}
                className="mt-7 inline-flex w-fit items-center rounded-xl bg-pine-900 px-6 py-3 font-display font-semibold text-ivory-50 transition-colors hover:bg-pine-800"
              >
                {cta.label}
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
