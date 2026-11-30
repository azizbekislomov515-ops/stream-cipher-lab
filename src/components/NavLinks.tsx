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

export function NavLinks({ mobile = false }: { mobile?: boolean }) {
  const path = usePathname();
  return (
    <>
      {LINKS.map(([href, label]) => {
        const on = path === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={closeMenu}
            aria-current={on ? "page" : undefined}
            className={
              mobile
                ? `flex min-h-11 items-center rounded-md px-3 text-base ${on ? "bg-subtle text-fg" : "text-muted hover:text-fg"}`
                : `flex min-h-11 items-center px-3 text-base underline-offset-[22px] ${on ? "text-fg underline decoration-accent decoration-1" : "text-muted hover:text-fg"}`
            }
          >
            {label}
          </Link>
        );
      })}
    </>
  );
}
