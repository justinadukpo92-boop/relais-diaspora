import { ShoppingBag, HandHeart, House, HardHat } from 'lucide-react';
import Reveal from './Reveal';
import Eyebrow from './Eyebrow';

const SERVICES = [
  {
    icon: ShoppingBag,
    title: 'Courses & achats',
    text: 'Courses, achats et livraisons pour vos proches : le besoin est décrit, l’agent s’en charge sur place.',
  },
  {
    icon: HandHeart,
    title: 'Services à la personne',
    text: 'Accompagnement, aide à domicile, rendez-vous : un service qualifié, au bon moment, au bon endroit.',
  },
  {
    icon: House,
    title: 'Maison & petits travaux',
    text: 'Visite de logement, entretien, vérification d’un bien : compte rendu et preuves à la clé.',
  },
  {
    icon: HardHat,
    title: 'Construction & chantiers',
    text: 'Suivi de chantier, coordination d’artisans, points d’avancement réguliers pour vos projets au pays.',
  },
];

export default function Services() {
  return (
    <section id="services" className="bg-white py-20 lg:py-28" aria-labelledby="services-titre">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>Nos services</Eyebrow>
          <h2 id="services-titre" className="font-display text-3xl font-semibold tracking-tight text-pine-900 sm:text-4xl">
            Des services pour chaque besoin
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-mute-600">
            Quatre catégories de demandes, pensées pour la vie réelle de la diaspora
            et de leurs proches.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(({ icon: Icon, title, text }, i) => (
            <Reveal
              key={title}
              as="article"
              className="group relative flex flex-col rounded-2xl border border-pine-900/10 bg-ivory-50 p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-pine-900/25 hover:bg-white hover:shadow-xl hover:shadow-pine-950/10"
            >
              <div className="flex items-start justify-between">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-pine-900 text-amber-500 transition-colors group-hover:bg-amber-500 group-hover:text-ink-900">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="font-display text-sm font-semibold text-pine-900/25" aria-hidden="true">
                  0{i + 1}
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-pine-900">{title}</h3>
              <p className="mt-2.5 flex-1 text-[15px] leading-relaxed text-mute-600">{text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
