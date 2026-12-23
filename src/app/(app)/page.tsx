import Link from "next/link";
import { FirebaseStatus } from "@/components/firebase-status";
import { MODULES } from "@/lib/modules";

export default function HomePage() {
  return (
    <section>
      <h1 className="font-serif text-3xl">Início</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Esqueleto do sistema da igreja. Cada módulo abaixo já tem rota própria e
        será ligado ao Firestore nas próximas etapas.
      </p>
      <div className="mt-6">
        <FirebaseStatus />
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {MODULES.map((module) => (
          <Link
            key={module.href}
            href={module.href}
            className="rounded-xl border border-line bg-panel p-5 hover:border-accent"
          >
            <h2 className="font-medium">{module.title}</h2>
            <p className="mt-2 text-sm text-muted">{module.summary}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
