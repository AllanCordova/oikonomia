"use client";

import { useAuth } from "@/components/auth-provider";

export function FirebaseStatus() {
  const { configured, user } = useAuth();

  if (!configured) {
    return (
      <p className="rounded-lg border border-line bg-panel px-4 py-3 text-sm text-muted">
        Firebase ainda não está ligado neste ambiente. Copie `.env.example` para
        `.env.local` e reinicie o servidor.
      </p>
    );
  }

  return (
    <p className="rounded-lg border border-line bg-accent-soft px-4 py-3 text-sm text-accent">
      Firebase conectado ao projeto da igreja
      {user?.email ? ` · sessão de ${user.email}` : ""}.
    </p>
  );
}
