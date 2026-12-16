"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/hoje", label: "Hoje", module: "hoje" },
  { href: "/agenda", label: "Agenda", module: "agenda" },
  { href: "/clientes", label: "Clientes", module: "clientes" },
  { href: "/devendo", label: "Devendo", module: "devendo" },
  { href: "/mais", label: "Mais", module: "ajustes" },
];

/** Barra inferior: só palavras, como as abas de um fichário. A aba atual leva a barra ferrugem. */
export function BottomNav({ modules }: { modules: string[] }) {
  const path = usePathname();
  const items = NAV.filter((n) => modules.includes(n.module));
  return (
    <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-[300] border-t border-rule-2 bg-paper pb-[env(safe-area-inset-bottom)] font-display">
      <ul className="mx-auto flex max-w-xl">
        {items.map((n) => {
          const active =
            path === n.href ||
            path.startsWith(n.href + "/") ||
            (n.href === "/mais" && ["/servicos", "/ajustes"].some((p) => path.startsWith(p)));
          return (
            <li key={n.href} className="flex-1">
              <Link
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`row-link relative flex min-h-14 items-center justify-center text-sm font-medium ${
                  active ? "text-accent" : "text-muted"
                }`}
              >
                {active && <span aria-hidden className="absolute inset-x-4 top-0 h-0.5 bg-accent" />}
                {n.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
