"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Wordmark } from "./logo";
import { ThemeToggle } from "./theme-toggle";

const LINKS = [
  { href: "/pools", label: "Circles" },
  { href: "/pools/create", label: "Start" },
  { href: "/rules", label: "Rules" },
];

function isActive(pathname: string, href: string) {
  if (href === "/pools") {
    return (
      pathname === "/pools" ||
      (pathname.startsWith("/pools/") && !pathname.startsWith("/pools/create"))
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-line bg-bg">
      <div className="container-shell flex h-full items-center justify-between gap-3">
        <Wordmark />

        <div className="flex items-center gap-1 sm:gap-2">
          <nav className="flex items-center gap-0.5 sm:gap-1" aria-label="Main">
            {LINKS.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-10 items-center rounded-[10px] px-2 text-[15px] font-medium transition-colors duration-200 sm:px-3 ${
                    active
                      ? "text-text underline decoration-1 underline-offset-[10px]"
                      : "text-muted hover:bg-surface hover:text-text"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <span className="mx-1 hidden h-5 w-px bg-line sm:block" aria-hidden="true" />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
