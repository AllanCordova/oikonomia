"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AppNav } from "@/components/app-nav";
import { useAuth } from "@/components/auth-provider";

export function AppShell({ children }: { children: ReactNode }) {
  const { configured, loading, user, logOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!configured || loading) {
      return;
    }

    if (!user) {
      router.replace("/login");
    }
  }, [configured, loading, router, user]);

  if (configured && (loading || !user)) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted">
        Carregando sessão...
      </div>
    );
  }

  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-panel px-4 py-6 md:border-r md:border-b-0">
        <p className="font-serif text-2xl text-accent">Oikonomia</p>
        <p className="mt-1 text-sm text-muted">Gestão da igreja</p>
        <div className="mt-6">
          <AppNav />
        </div>
        {configured && user ? (
          <button
            type="button"
            onClick={() => logOut()}
            className="mt-8 text-sm text-muted underline-offset-2 hover:underline"
          >
            Sair
          </button>
        ) : (
          <p className="mt-8 text-xs leading-5 text-muted">
            Modo local sem Firebase. As telas abrem para montar o esqueleto.
          </p>
        )}
      </aside>
      <div className="px-4 py-6 md:px-8 md:py-8">{children}</div>
    </div>
  );
}
