"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";

const LINKS = [
  ["/", "Nazariya"],
  ["/lab", "Laboratoriya"],
] as const;

// Mobil <details> menyusini havola bosilganda yopish
const closeMenu = (e: MouseEvent<HTMLAnchorElement>) => e.currentTarget.closest("details")?.removeAttribute("open");

export function NavLinks({ className = "" }: { className?: string }) {
  const path = usePathname();
  return (
    <>
      {LINKS.map(([href, label]) => {
        const on = path === href;
        return (
          <Link key={href} href={href} onClick={closeMenu} aria-current={on ? "page" : undefined}
            className={`rounded-md px-3 py-1.5 text-sm transition ${on ? "bg-panel-2 text-white" : "text-muted hover:bg-panel-2 hover:text-white"} ${className}`}>
            {label}
          </Link>
        );
      })}
    </>
  );
}
