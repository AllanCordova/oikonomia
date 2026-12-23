import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <section className="w-full max-w-md rounded-2xl border border-line bg-panel p-6">
        <p className="font-serif text-3xl text-accent">Oikonomia</p>
        <h1 className="mt-4 text-xl font-medium">Entrar</h1>
        <p className="mt-2 mb-6 text-sm text-muted">
          Use a conta da secretaria, da biblioteca ou da ação social.
        </p>
        <LoginForm />
      </section>
    </main>
  );
}
