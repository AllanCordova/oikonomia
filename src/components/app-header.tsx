"use client";

import Link from "next/link";
import { LogOut, Menu } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Tooltip } from "@/components/tooltip";

export function AppHeader({
  mobileOpen,
  onToggleMobile,
}: {
  mobileOpen: boolean;
  onToggleMobile: () => void;
}) {
  const { configured, user, logOut } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-panel/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <Tooltip label={mobileOpen ? "Fechar menu" : "Abrir menu"}>
            <button
              type="button"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-muted transition hover:bg-accent-soft hover:text-accent md:hidden"
              aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={mobileOpen}
              onClick={onToggleMobile}
            >
              <Menu size={18} />
            </button>
          </Tooltip>
          <Link href="/" className="min-w-0" title="Início">
            <span className="block truncate font-serif text-2xl text-accent">
              Oikonomia
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {user?.email ? (
            <span className="hidden max-w-56 truncate text-sm text-muted sm:inline">
              {user.email}
            </span>
          ) : null}
          {configured && user ? (
            <Tooltip label="Sair">
              <button
                type="button"
                onClick={() => logOut()}
                aria-label="Sair"
                className="inline-flex h-9 items-center gap-2 rounded-md border border-line px-3 text-sm text-ink transition hover:bg-accent-soft"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </Tooltip>
          ) : null}
        </div>
      </div>
    </header>
  );
}
