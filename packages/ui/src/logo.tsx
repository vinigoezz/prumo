import Link from "next/link";

/** Símbolo: um prumo (fio + peso), a ferramenta que mostra se a obra está no eixo. */
function Mark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true" focusable="false">
      <path d="M12 1.5v5" stroke="currentColor" strokeWidth={1.8} strokeLinecap="square" />
      <rect x="9" y="6.5" width="6" height="2.5" fill="currentColor" />
      <path d="M7 10h10l-5 12.5z" fill="currentColor" />
    </svg>
  );
}

/** Marca: símbolo + nome em Familjen Grotesk. */
export function Logo({ href }: { href?: string }) {
  const mark = (
    <span className="inline-flex items-center gap-1.5 font-display text-xl font-semibold tracking-[-0.028em] text-ink">
      <Mark />
      Prumo
    </span>
  );
  return href ? (
    <Link href={href} aria-label="Prumo, início" className="inline-block">
      {mark}
    </Link>
  ) : (
    mark
  );
}
