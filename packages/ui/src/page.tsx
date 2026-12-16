import Link from "next/link";

export function PageHeader({
  title,
  subtitle,
  back,
  action,
}: {
  title: string;
  subtitle?: string;
  back?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-[200] flex items-center gap-3 border-b border-rule bg-paper px-4 pb-3 pt-5">
      {back && (
        <Link href={back} aria-label="Voltar" className="btn-secondary h-11 w-11 shrink-0 p-0">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="square" aria-hidden="true" focusable="false">
            <path d="M15 18 9 12l6-6" />
          </svg>
        </Link>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-pretty">{title}</h1>
        {subtitle && <p className="mt-1 truncate text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

/** Estado vazio: o que vai aqui e a ação que preenche. */
export function Empty({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="border-y border-rule-2 py-8">
      <p className="font-display text-lg font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-xs text-muted">{text}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export function PrimaryLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="btn-primary shrink-0">
      {label}
    </Link>
  );
}

/** Mensagem de confirmação discreta (após salvar, importar…). */
export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="border-l-2 border-rule-2 bg-key-face px-3 py-2 text-sm font-medium">
      {children}
    </p>
  );
}
