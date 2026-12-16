import { SignupForm } from "@/components/auth-forms";
import { Logo } from "@prumo/ui/logo";
import { SEGMENTS } from "@prumo/core/niches";

export default function CriarContaPage() {
  const segments = Object.entries(SEGMENTS).map(([key, s]) => ({ key, label: s.label }));
  return (
    <main className="mx-auto max-w-md px-5 py-10">
      <Logo href="/" />
      <h1 className="mt-10">Criar conta grátis</h1>
      <p className="mb-8 mt-2 text-ink-2">Leva 1 minuto. Já deixamos alguns serviços prontos pra você.</p>
      <SignupForm segments={segments} />
    </main>
  );
}
