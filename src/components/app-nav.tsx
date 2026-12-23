"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { listenStaffRole } from "@/lib/baskets";
import { MODULES } from "@/lib/modules";

const LINKS = [{ href: "/", title: "Início" }, ...MODULES];

export function AppNav() {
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
    ? [...LINKS, { href: "/admin", title: "Admin" }]
    : LINKS;

  return (
    <nav className="flex flex-col gap-1">
      {links.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(`${link.href}/`);

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-md px-3 py-2 text-sm ${
              active
                ? "bg-accent-soft font-medium text-accent"
                : "text-ink hover:bg-accent-soft/60"
            }`}
          >
            {link.title}
          </Link>
        );
      })}
    </nav>
  );
}
