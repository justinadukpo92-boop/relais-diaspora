import { Globe2, ShieldAlert, Repeat } from 'lucide-react';
import Reveal from './Reveal';
import Eyebrow from './Eyebrow';

const POINTS = [
  {
    icon: Globe2,
    title: 'Être loin ne veut pas dire être absent',
    text: "Vous habitez à des milliers de kilomètres, mais vos proches ont des besoins concrets : courses, accompagnement, petits travaux. Sans relais fiable, ces besoins restent sans réponse.",
  },
  {
    icon: ShieldAlert,
    title: 'La confiance ne se décrète pas',
    text: 'Envoyer de l’argent à un inconnu, caler un rendez-vous à distance, gérer un litige à l’autre bout du monde : sans cadre, chaque transaction est un risque.',
  },
  {
    icon: Repeat,
    title: 'Les solutions existent, mais dispersées',
    text: 'Réseaux sociaux, bouche à oreille, groupes de diaspora : les demandes circulent, mais sans transparence sur les prix, les compétences ni la suite donnée.',
  },
];

export default function Problem() {
  return (
    <section className="bg-ivory-100 py-20 lg:py-28" aria-labelledby="probleme-titre">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>Le constat</Eyebrow>
          <h2 id="probleme-titre" className="font-display text-3xl font-semibold tracking-tight text-pine-900 sm:text-4xl">
            Le problème n'est pas le besoin, c'est le relais
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-mute-600">
            Entre la diaspora et les intervenants locaux, il manque un tiers de
            confiance qui organise, sécurise et rend compte.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {POINTS.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} as="article" className="relative rounded-2xl bg-white p-8 pt-9">
              <span
                className="absolute -top-4 left-7 inline-flex h-8 w-8 items-center justify-center rounded-full bg-pine-900 font-display text-sm font-bold text-amber-500"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-ivory-100 text-pine-800">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-lg font-semibold text-pine-900">{title}</h3>
              <p className="mt-3 leading-relaxed text-mute-600">{text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
