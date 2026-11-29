import Link from "next/link";

import { ISUSU_ADDRESS, isConfigured } from "@/lib/config";

import { BnbLogo } from "./bnb-logo";
import { Wordmark } from "./logo";
import { RiskStrip } from "./risk-note";

const LINKS = [
  { href: "/pools", label: "Circles" },
  { href: "/pools/create", label: "Start" },
  { href: "/rules", label: "Rules" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-bg">
      <div className="container-shell py-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <Wordmark />
            <nav className="flex items-center gap-4 text-[14px]" aria-label="Footer">
              {LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-muted transition-colors duration-200 hover:text-text"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-muted">
            {isConfigured ? (
              <a
                href={`https://bscscan.com/address/${ISUSU_ADDRESS}`}
                target="_blank"
                rel="noreferrer"
                className="break-anywhere font-mono text-[14px] text-text underline decoration-1 underline-offset-4 transition-colors duration-200 hover:text-muted"
              >
                {ISUSU_ADDRESS}
              </a>
            ) : (
              <span className="text-[14px]">Contract not configured</span>
            )}
            <span className="inline-flex items-center gap-1.5 text-[14px]">
              <BnbLogo size={16} />
              Built on BNB Chain
            </span>
          </div>
        </div>

        <div className="mt-4 border-t border-line pt-4">
          <RiskStrip />
        </div>
      </div>
    </footer>
  );
}
