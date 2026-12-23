"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MODULES } from "@/lib/modules";

const LINKS = [{ href: "/", title: "Início" }, ...MODULES];

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {LINKS.map((link) => {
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
