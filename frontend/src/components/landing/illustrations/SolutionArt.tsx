/**
 * Illustration solution — paiement séquestré et confiance.
 * Style semi-flat, palette du site. Purement décorative : aria-hidden.
 */
export default function SolutionArt({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 440 360"
      className={className}
      role="img"
      aria-label="Illustration : un bouclier protège un échange entre deux mains"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="220" cy="180" r="165" fill="#efece3" />

      {/* Bouclier */}
      <path
        d="M220 55c38 0 66 8 88 20 16 9 27 19 33 30v75c0 55-30 90-75 108-6 2-12 2-18 0-45-18-75-53-75-108V105c6-11 17-21 33-30 22-12 50-20 88-20z"
        fill="#0f3d3e"
      />
      <path
        d="M220 78c30 0 53 6 72 17 14 8 23 16 29 26v70c0 45-24 75-63 90-5 2-9 2-13 0-39-15-63-45-63-90V121c6-10 15-18 29-26 19-11 42-17 72-17z"
        fill="#f7f5f0"
      />
      {/* Cadenas */}
      <rect x="197" y="168" width="46" height="36" rx="8" fill="#e8a33d" />
      <path d="M206 168v-14a14 14 0 0 1 28 0v14" fill="none" stroke="#0f3d3e" strokeWidth="7" />
      <circle cx="220" cy="184" r="5" fill="#0f3d3e" />
      <rect x="218" y="186" width="4" height="10" rx="2" fill="#0f3d3e" />

      {/* Mains stylisées en bas */}
      <path d="M90 330c20-14 45-14 60 0 8 7 22 7 30 0" fill="none" stroke="#0f3d3e" strokeWidth="6" strokeLinecap="round" />
      <path d="M350 330c-20-14-45-14-60 0-8 7-22 7-30 0" fill="none" stroke="#0f3d3e" strokeWidth="6" strokeLinecap="round" />

      {/* Étoiles confiance */}
      <path d="M120 90l4 8 9 1-6.5 6 1.5 9-8-4.5-8 4.5 1.5-9-6.5-6 9-1z" fill="#e8a33d" />
      <path d="M330 80l3 7 8 1-6 5.5 1.5 8-6.5-4-6.5 4 1.5-8-6-5.5 8-1z" fill="#e8a33d" opacity="0.8" />
    </svg>
  );
}
