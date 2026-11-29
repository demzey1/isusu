import Link from "next/link";

export const btnBase =
  "inline-flex h-12 items-center justify-center gap-2 rounded-[10px] px-6 text-[15px] font-semibold transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text disabled:pointer-events-none disabled:opacity-45";

export const btnPrimary = `${btnBase} bg-accent text-[#14110F] hover:bg-[#e09a2c]`;

const linkBase =
  "inline-flex items-center gap-2 text-[15px] font-medium text-text underline decoration-1 underline-offset-4 transition-colors duration-200 hover:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text disabled:pointer-events-none disabled:opacity-45";

export const btnGhost = linkBase;
export const btnDarkGhost = linkBase;
export const btnQuiet = `${linkBase} text-muted hover:text-text`;

export const btnSecondary = `${btnBase} border border-line bg-surface text-text hover:border-text/40 hover:bg-bg`;

export const chip =
  "inline-flex items-center gap-1.5 rounded-[10px] border border-line px-2.5 py-1 text-[14px] font-medium text-muted";

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost" | "dark" | "quiet";
  className?: string;
}) {
  const style =
    variant === "ghost"
      ? btnGhost
      : variant === "dark"
        ? btnDarkGhost
        : variant === "quiet"
          ? btnQuiet
          : btnPrimary;
  return (
    <Link href={href} className={`${style} ${className}`}>
      {children}
    </Link>
  );
}
