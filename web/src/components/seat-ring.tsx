"use client";

import { formatUsdt } from "@/lib/format";
import { seatState, type CircleDetail, type SeatState } from "@/lib/types";

import { UsdtLogo } from "./usdt-logo";

const SEAT_STYLE: Record<SeatState, string> = {
  empty:
    "border-2 border-dashed border-line bg-cream text-secondary hover:border-marigold hover:text-ink",
  taken: "border border-line bg-ink text-cream",
  paid: "border border-moss bg-moss text-cream",
  late: "border border-clay bg-clay text-cream",
  defaulted: "border border-clay bg-cream text-clay",
};

const SEAT_LABEL: Record<SeatState, string> = {
  empty: "open",
  taken: "taken, not paid yet",
  paid: "paid this round",
  late: "late this round",
  defaulted: "defaulted",
};

export function SeatRing({
  detail,
  now,
  selected,
  onSelect,
  className = "",
}: {
  detail: CircleDetail;
  now: number;
  selected?: number | null;
  onSelect?: (slot: number) => void;
  className?: string;
}) {
  const { view, seats } = detail;
  const started = view.joined === view.slots;
  const recipient = started && !view.finished && !view.cancelled ? view.round : 0;
  const payouts = seats.filter((seat) => (seat.member?.received ?? 0n) > 0n).length;
  const joinable =
    Boolean(onSelect) &&
    !started &&
    !view.finished &&
    !view.cancelled &&
    now <= Number(view.joinDeadline) &&
    now > 0;
  const size =
    view.slots > 6
      ? "h-10 w-10 text-[13px] sm:h-12 sm:w-12"
      : "h-12 w-12 text-[13px] sm:h-14 sm:w-14 sm:text-sm";

  return (
    <div className={`relative mx-auto aspect-square w-full max-w-md ${className}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r="42.5"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeWidth="0.45"
          strokeDasharray="0.6 2.4"
          strokeLinecap="round"
          className="text-ink"
        />
      </svg>

      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex h-[47%] w-[47%] flex-col items-center justify-center rounded-full border border-line bg-cream px-3 text-center">
          {view.cancelled ? (
            <>
              <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-secondary">
                Cancelled
              </span>
              <span className="mt-1 font-display text-xl leading-tight text-ink sm:text-2xl">
                Full refunds
              </span>
            </>
          ) : view.finished ? (
            <>
              <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-secondary">
                Complete
              </span>
              <span className="mt-1 font-display text-xl leading-tight text-ink sm:text-2xl">
                {payouts} {payouts === 1 ? "payout" : "payouts"}
              </span>
            </>
          ) : started ? (
            <>
              <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-secondary">
                Round {view.round} of {view.slots}
              </span>
              <span className="mt-2 flex items-baseline justify-center gap-1">
                <UsdtLogo size={16} className="shrink-0" />
                <span className="tnum font-mono text-xl leading-none text-ink sm:text-2xl">
                  {formatUsdt(view.contribution * BigInt(view.active))}
                </span>
              </span>
              <span className="mt-2 text-[13px] leading-tight text-secondary">
                {view.active} paying · seat {recipient} gets it
              </span>
            </>
          ) : (
            <>
              <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-secondary">
                Seats taken
              </span>
              <span className="tnum mt-2 font-mono text-3xl leading-none text-ink">
                {view.joined}
                <span className="text-secondary">/{view.slots}</span>
              </span>
              <span className="mt-2 text-[13px] leading-tight text-secondary">
                {formatUsdt(view.contribution * BigInt(view.slots))} pot
              </span>
            </>
          )}
        </div>
      </div>

      {seats.map((seat) => {
        const angle = ((seat.slot - 1) / view.slots) * Math.PI * 2 - Math.PI / 2;
        const left = 50 + Math.cos(angle) * 41;
        const top = 50 + Math.sin(angle) * 41;
        const state = seatState(seat, view, now);
        const isRecipient = seat.slot === recipient;
        const isSelected = selected === seat.slot;
        const interactive = joinable && state === "empty";
        const seatClass = isSelected
          ? "border border-marigold bg-marigold text-ink"
          : SEAT_STYLE[state];

        return (
          <button
            key={seat.slot}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onSelect?.(seat.slot)}
            aria-label={`Seat ${seat.slot}: ${SEAT_LABEL[state]}${
              isRecipient ? ", receives the pot this round" : ""
            }`}
            aria-pressed={isSelected}
            className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-mono transition-colors ${size} ${seatClass} ${
              interactive ? "cursor-pointer" : "cursor-default"
            } ${isRecipient && !isSelected ? "border-2 border-marigold" : ""}`}
            style={{ left: `${left}%`, top: `${top}%` }}
          >
            <span className="tnum">{seat.slot}</span>
            {isRecipient ? (
              <span className="absolute -bottom-2 rounded-full border border-line bg-marigold px-2 py-0.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-ink">
                Pot
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function RingLegend({ className = "" }: { className?: string }) {
  const items: { label: string; className: string }[] = [
    { label: "Open", className: "border-2 border-dashed border-line bg-cream" },
    { label: "Taken", className: "bg-ink" },
    { label: "Paid", className: "bg-moss" },
    { label: "Late", className: "bg-clay" },
    { label: "Defaulted", className: "border border-clay bg-cream" },
    { label: "Gets the pot", className: "bg-marigold" },
  ];
  return (
    <ul className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13px] text-secondary ${className}`}>
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${item.className}`} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
