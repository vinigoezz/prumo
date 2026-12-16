"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login, signup } from "@/app/auth-actions";
import { SubmitButton } from "@prumo/ui/primitives";

export function LoginForm() {
  const [state, action] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">E-mail</label>
        <input className="input" id="email" name="email" type="email" autoComplete="email" defaultValue={state?.values?.email} required />
      </div>
      <div>
        <label className="label" htmlFor="password">Senha</label>
        <input className="input" id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      {state?.error && <p role="alert" className="border-l-2 border-error bg-key-face px-3 py-2 text-sm font-medium text-error">{state.error}</p>}
      <SubmitButton pendingText="Entrando…">Entrar</SubmitButton>
      <p className="text-sm text-muted">
        Ainda não tem conta?{" "}
        <Link href="/criar-conta" className="link">Criar grátis</Link>
      </p>
    </form>
  );
}

export function SignupForm({ segments }: { segments: { key: string; label: string }[] }) {
  const [state, action] = useActionState(signup, undefined);
  return (
    <form action={action} className="space-y-4">
      <fieldset>
        <legend className="label">Qual é o seu ramo?</legend>
        <div className="tray grid grid-cols-2 gap-1">
          {segments.map((s, i) => (
            <label key={s.key} className="cursor-pointer">
              <input type="radio" name="segment" value={s.key} defaultChecked={state?.values?.segment ? state.values.segment === s.key : i === 0} className="peer sr-only" />
              <span className="key-option flex min-h-14 items-center font-display font-medium peer-checked:translate-y-[2px] peer-checked:border-accent peer-checked:bg-accent-wash peer-checked:text-accent-deep peer-checked:shadow-[var(--shadow-key-press)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus">
                {s.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label className="label" htmlFor="business">Nome do negócio</label>
        <input className="input" id="business" name="business" placeholder="Ex.: Barbearia do Zé" defaultValue={state?.values?.business} required />
      </div>
      <div>
        <label className="label" htmlFor="name">Seu nome</label>
        <input className="input" id="name" name="name" autoComplete="name" defaultValue={state?.values?.name} required />
      </div>
      <div>
        <label className="label" htmlFor="email">E-mail</label>
        <input className="input" id="email" name="email" type="email" autoComplete="email" defaultValue={state?.values?.email} required />
      </div>
      <div>
        <label className="label" htmlFor="password">Crie uma senha</label>
        <input className="input" id="password" name="password" type="password" autoComplete="new-password" minLength={6} required />
      </div>
      {state?.error && <p role="alert" className="border-l-2 border-error bg-key-face px-3 py-2 text-sm font-medium text-error">{state.error}</p>}
      <SubmitButton pendingText="Criando…">Criar minha conta</SubmitButton>
      <p className="text-sm text-muted">
        Já tem conta? <Link href="/entrar" className="link">Entrar</Link>
      </p>
    </form>
  );
}
