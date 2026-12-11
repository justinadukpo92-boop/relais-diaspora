/**
 * Illustration hero — « la diaspora au service du local ».
 * Style semi-flat, palette du site. Purement décorative : aria-hidden.
 */
export default function HeroArt({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 400"
      className={className}
      role="img"
      aria-label="Illustration : un pont relie la diaspora à un intervenant local"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Fond doux */}
      <circle cx="240" cy="200" r="180" fill="#efece3" />

      {/* Pont / lien diaspora → local */}
      <path
        d="M70 250 C 150 190, 330 190, 410 250"
        fill="none"
        stroke="#0f3d3e"
        strokeWidth="3"
        strokeDasharray="1 10"
        strokeLinecap="round"
      />
      <circle cx="240" cy="205" r="7" fill="#e8a33d" />

      {/* Groupe diaspora (gauche) : valise + personne */}
      <g>
        <rect x="52" y="238" width="58" height="42" rx="8" fill="#0f3d3e" />
        <rect x="66" y="228" width="30" height="12" rx="6" fill="none" stroke="#0f3d3e" strokeWidth="4" />
        <path d="M58 252h46M58 264h46" stroke="#e8a33d" strokeWidth="3" strokeLinecap="round" />
        <circle cx="81" cy="196" r="22" fill="#f7f5f0" stroke="#0f3d3e" strokeWidth="3" />
        <circle cx="81" cy="188" r="8" fill="#0f3d3e" />
        <path d="M66 214c0-9 7-15 15-15s15 6 15 15" fill="#0f3d3e" />
      </g>

      {/* Groupe local (droite) : maison + personne */}
      <g>
        <path d="M368 262V224l30-24 30 24v38z" fill="#0f3d3e" />
        <rect x="392" y="240" width="12" height="22" rx="2" fill="#e8a33d" />
        <circle cx="398" cy="150" r="22" fill="#f7f5f0" stroke="#0f3d3e" strokeWidth="3" />
        <circle cx="398" cy="142" r="8" fill="#0f3d3e" />
        <path d="M383 168c0-9 7-15 15-15s15 6 15 15" fill="#0f3d3e" />
      </g>

      {/* Écusson confiance au centre */}
      <g>
        <circle cx="240" cy="120" r="34" fill="#f7f5f0" stroke="#0f3d3e" strokeWidth="3" />
        <path
          d="M240 98l5.5 11 12 1.7-8.7 8.5 2 12-10.8-5.7-10.8 5.7 2-12-8.7-8.5 12-1.7z"
          fill="#e8a33d"
        />
      </g>

      {/* Points décoratifs */}
      <circle cx="140" cy="110" r="6" fill="#e8a33d" opacity="0.7" />
      <circle cx="340" cy="100" r="5" fill="#0f3d3e" opacity="0.5" />
      <circle cx="300" cy="330" r="7" fill="#e8a33d" opacity="0.5" />
      <circle cx="180" cy="345" r="5" fill="#0f3d3e" opacity="0.4" />
    </svg>
  );
}
