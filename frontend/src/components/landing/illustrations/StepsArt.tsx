/**
 * Illustration fonctionnement — 3 étapes : publier, matcher, sécuriser.
 * Style semi-flat, palette du site. Purement décorative : aria-hidden.
 */
export default function StepsArt({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 240"
      className={className}
      role="img"
      aria-label="Illustration : trois étapes reliées — publier une demande, recevoir une offre, sécuriser le paiement"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Étape 1 : document */}
      <g>
        <rect x="30" y="60" width="90" height="110" rx="10" fill="#f7f5f0" stroke="#0f3d3e" strokeWidth="3" />
        <rect x="48" y="84" width="54" height="8" rx="4" fill="#0f3d3e" />
        <rect x="48" y="102" width="54" height="8" rx="4" fill="#0f3d3e" opacity="0.35" />
        <rect x="48" y="120" width="38" height="8" rx="4" fill="#0f3d3e" opacity="0.35" />
        <circle cx="75" cy="48" r="18" fill="#e8a33d" stroke="#0f3d3e" strokeWidth="3" />
        <text x="75" y="55" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0f3d3e" fontFamily="sans-serif">1</text>
      </g>

      {/* Flèche 1→2 */}
      <path d="M132 115h36m0 0-8-8m8 8-8 8" fill="none" stroke="#0f3d3e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      {/* Étape 2 : poissonnage / offre */}
      <g>
        <rect x="180" y="60" width="90" height="110" rx="10" fill="#f7f5f0" stroke="#0f3d3e" strokeWidth="3" />
        <circle cx="225" cy="92" r="14" fill="#e8a33d" stroke="#0f3d3e" strokeWidth="3" />
        <path d="M225 84l3 6 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z" fill="#0f3d3e" />
        <rect x="198" y="116" width="54" height="8" rx="4" fill="#0f3d3e" opacity="0.35" />
        <rect x="198" y="132" width="38" height="8" rx="4" fill="#0f3d3e" opacity="0.35" />
        <circle cx="225" cy="48" r="18" fill="#e8a33d" stroke="#0f3d3e" strokeWidth="3" />
        <text x="225" y="55" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0f3d3e" fontFamily="sans-serif">2</text>
      </g>

      {/* Flèche 2→3 */}
      <path d="M282 115h36m0 0-8-8m8 8-8 8" fill="none" stroke="#0f3d3e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      {/* Étape 3 : bouclier */}
      <g>
        <rect x="330" y="60" width="90" height="110" rx="10" fill="#f7f5f0" stroke="#0f3d3e" strokeWidth="3" />
        <path d="M375 84c12 0 20 3 26 7v16c0 16-9 26-23 32-2 .8-4 .8-6 0-14-6-23-16-23-32V91c6-4 14-7 26-7z" fill="#e8a33d" stroke="#0f3d3e" strokeWidth="2.5" />
        <path d="M375 104l4 4 7-8" fill="none" stroke="#0f3d3e" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="348" y="132" width="54" height="8" rx="4" fill="#0f3d3e" opacity="0.35" />
        <circle cx="375" cy="48" r="18" fill="#e8a33d" stroke="#0f3d3e" strokeWidth="3" />
        <text x="375" y="55" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0f3d3e" fontFamily="sans-serif">3</text>
      </g>

      {/* Ligne de fond */}
      <path d="M20 210h440" stroke="#0f3d3e" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" opacity="0.4" />
    </svg>
  );
}
