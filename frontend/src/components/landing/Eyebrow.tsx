/** Label éditorial au-dessus d'un titre de section. */
export default function Eyebrow({ children, tone = 'dark' }: { children: string; tone?: 'dark' | 'light' }) {
  return (
    <p
      className={`mb-3 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] ${
        tone === 'light' ? 'text-amber-500' : 'text-pine-800'
      }`}
    >
      <span className="h-px w-8 bg-amber-500" aria-hidden="true" />
      {children}
    </p>
  );
}
