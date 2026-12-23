"use client";

import { useEffect, useState, type ComponentType } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Cake,
  House,
  Shield,
  ShoppingBasket,
  Users,
  BookOpen,
  ArrowLeftRight,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Tooltip } from "@/components/tooltip";
import { listenStaffRole } from "@/lib/baskets";
import { MODULES } from "@/lib/modules";

type NavIcon = ComponentType<{ size?: number; className?: string }>;

const MODULE_ICONS: Record<(typeof MODULES)[number]["href"], NavIcon> = {
  "/pessoas": Users,
  "/livros": BookOpen,
  "/emprestimos": ArrowLeftRight,
  "/cestas": ShoppingBasket,
  "/aniversarios": Cake,
};

const LINKS: { href: string; title: string; icon: NavIcon }[] = [
  { href: "/", title: "Início", icon: House },
  ...MODULES.map((module) => ({
    href: module.href,
    title: module.title,
    icon: MODULE_ICONS[module.href],
  })),
];

export function AppNav({ collapsed }: { collapsed: boolean }) {
  const pathname = usePathname();
  const { configured, user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!configured || !user) {
      return;
    }

    return listenStaffRole(
      user.uid,
      (role) => setIsAdmin(role === "church-admin"),
      () => setIsAdmin(false),
    );
  }, [configured, user]);

  const links = isAdmin
    ? [...LINKS, { href: "/admin", title: "Admin", icon: Shield }]
    : LINKS;

  return (
    <nav className="flex flex-col gap-1">
      {links.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(`${link.href}/`);
        const Icon = link.icon;
        const item = (
          <Link
            href={link.href}
            aria-label={link.title}
            title={collapsed ? link.title : undefined}
            className={`flex w-full items-center rounded-md text-sm ${
              collapsed ? "h-10 justify-center px-0" : "gap-3 px-3 py-2"
            } ${
              active
                ? "bg-accent-soft font-medium text-accent"
                : "text-ink hover:bg-accent-soft/60"
            }`}
          >
            <Icon size={16} className="shrink-0" />
            {collapsed ? null : <span className="truncate">{link.title}</span>}
          </Link>
        );

        if (!collapsed) {
          return <span key={link.href} className="block">{item}</span>;
        }

        return (
          <Tooltip key={link.href} label={link.title} side="right" className="w-full">
            {item}
          </Tooltip>
        );
      })}
    </nav>
  );
}
