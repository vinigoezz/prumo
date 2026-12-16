import { LoginForm } from "@/components/auth-forms";
import { Logo } from "@prumo/ui/logo";

export default function EntrarPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-10">
      <Logo href="/" />
      <h1 className="mt-10">Entrar</h1>
      <p className="mb-8 mt-2 text-ink-2">Sua agenda e suas cobranças te esperando.</p>
      <LoginForm />
    </main>
  );
}
