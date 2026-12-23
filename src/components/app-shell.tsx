"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { PanelLeftClose } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { AppNav } from "@/components/app-nav";
import { useAuth } from "@/components/auth-provider";
import { Tooltip } from "@/components/tooltip";

const COLLAPSE_KEY = "oikonomia.sidebar-collapsed";
const collapseListeners = new Set<() => void>();

function emitCollapseChange() {
  collapseListeners.forEach((listener) => listener());
}

function subscribeCollapsed(onStoreChange: () => void) {
  collapseListeners.add(onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    collapseListeners.delete(onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function getCollapsed() {
  return window.localStorage.getItem(COLLAPSE_KEY) === "1";
}

function getCollapsedServer() {
  return false;
}

function subscribeDesktop(onStoreChange: () => void) {
  const media = window.matchMedia("(min-width: 768px)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getDesktop() {
  return window.matchMedia("(min-width: 768px)").matches;
}

function getDesktopServer() {
  return false;
}

export function AppShell({ children }: { children: ReactNode }) {
  const { configured, loading, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(
    subscribeCollapsed,
    getCollapsed,
    getCollapsedServer,
  );
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktop,
    getDesktopServer,
  );
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const mobileOpen = mobileOpenPath === pathname;
  const sidebarCollapsed = isDesktop && collapsed;

  useEffect(() => {
    if (!configured || loading) {
      return;
    }

    if (!user) {
      router.replace("/login");
    }
  }, [configured, loading, router, user]);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpenPath(null);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  function toggleCollapsed() {
    window.localStorage.setItem(COLLAPSE_KEY, collapsed ? "0" : "1");
    emitCollapseChange();
  }

  if (configured && (loading || !user)) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted">
        Carregando sessão...
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AppHeader
        mobileOpen={mobileOpen}
        onToggleMobile={() =>
          setMobileOpenPath((current) => (current === pathname ? null : pathname))
        }
      />
      <div className="flex">
        <div
          aria-hidden={!mobileOpen}
          className={`fixed inset-x-0 top-16 bottom-0 z-40 bg-ink/20 transition-opacity md:hidden ${
            mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          onClick={() => setMobileOpenPath(null)}
        />
        <aside
          className={`fixed top-16 bottom-0 left-0 z-50 flex w-64 max-w-[85vw] flex-col border-r border-line bg-panel transition-transform duration-200 md:sticky md:top-16 md:z-auto md:h-[calc(100vh-4rem)] md:max-w-none md:translate-x-0 md:transition-[width] ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          } ${sidebarCollapsed ? "md:w-16" : "md:w-64"}`}
        >
          <div
            className={`flex items-center border-b border-line ${
              sidebarCollapsed
                ? "justify-center px-2 py-3"
                : "justify-between gap-3 px-4 py-3"
            }`}
          >
            {sidebarCollapsed ? null : (
              <p className="truncate text-sm text-muted">Gestão da igreja</p>
            )}
            <Tooltip
              label={sidebarCollapsed ? "Expandir painel" : "Recolher painel"}
            >
              <button
                type="button"
                onClick={toggleCollapsed}
                aria-label={
                  sidebarCollapsed ? "Expandir painel" : "Recolher painel"
                }
                className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line text-ink transition hover:bg-accent-soft md:inline-flex"
              >
                <PanelLeftClose
                  size={16}
                  className={`transition-transform ${sidebarCollapsed ? "rotate-180" : ""}`}
                />
              </button>
            </Tooltip>
          </div>
          <div className="flex-1 px-2 py-3">
            <AppNav collapsed={sidebarCollapsed} />
          </div>
        </aside>
        <div className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">{children}</div>
      </div>
    </div>
  );
}
