import Link from "next/link";

/** A ring of five seats around an open centre. Neutral by design. */
export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  const seats = Array.from({ length: 5 }, (_, index) => {
    const angle = (index / 5) * Math.PI * 2 - Math.PI / 2;
    return {
      cx: 16 + Math.cos(angle) * 10,
      cy: 16 + Math.sin(angle) * 10,
    };
  });

  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      {seats.map((seat, index) => (
        <circle
          key={index}
          cx={seat.cx}
          cy={seat.cy}
          r={index === 0 ? 3 : 2.3}
          fill="currentColor"
        />
      ))}
      <circle cx="16" cy="16" r="3.1" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 text-text ${className}`}
      aria-label="Isusu home"
    >
      <LogoMark className="h-7 w-7 shrink-0" />
      <span className="font-display text-[24px] font-semibold leading-none tracking-[-0.02em]">
        Isusu
      </span>
    </Link>
  );
}
