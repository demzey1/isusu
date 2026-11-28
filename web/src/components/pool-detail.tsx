"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { ButtonLink } from "@/components/button";
import { CirclePanel } from "@/components/circle-panel";
import { Countdown } from "@/components/countdown";
import { ArrowRight } from "@/components/icons";
import { RingLegend, SeatRing } from "@/components/seat-ring";
import { UsdtLogo } from "@/components/usdt-logo";
import { ISUSU_ADDRESS } from "@/lib/config";
import { formatDate, formatDuration, formatUsdt, shortAddress } from "@/lib/format";
import { useCircleDetail, useNow } from "@/lib/hooks";
import {
  circleStatus,
  STATUS_LABEL,
  type CircleStatus,
  type Seat,
} from "@/lib/types";

const STATUS_TONE: Record<CircleStatus, string> = {
  open: "text-ink",
  expired: "text-clay",
  active: "text-ink",
  finished: "text-secondary",
  cancelled: "text-clay",
};

export function PoolDetail({ id }: { id: number }) {
  const now = useNow();
  const query = useCircleDetail(id);
  const [selected, setSelected] = useState<number | null>(null);

  const detail = query.data;
  const status = detail && now ? circleStatus(detail.view, now) : null;

  // If someone else took the seat you were looking at, clear it.
  useEffect(() => {
    if (!detail || !selected) return;
    const seat = detail.seats.find((entry) => entry.slot === selected);
    if (seat?.owner || detail.view.finished) setSelected(null);
  }, [detail, selected]);

  const paidCount = useMemo(
    () => detail?.seats.filter((seat) => seat.member?.paid).length ?? 0,
    [detail],
  );

  if (Number.isNaN(id) || id <= 0) {
    return <NotFound />;
  }

  if (query.isLoading) {
    return (
      <div className="container-shell section-shell">
        <p className="label">Circle {id}</p>
        <p className="mt-3 text-base text-secondary">Reading the circle from the chain.</p>
      </div>
    );
  }

  if (query.isError || !detail) {
    return <NotFound />;
  }

  const { view, seats } = detail;
  const seatStatus = (seat: Seat) => {
    if (!seat.owner) return { label: "Open", tone: "text-secondary" };
    if (seat.member?.defaulted) return { label: "Defaulted", tone: "text-clay" };
    if (view.cancelled) {
      return seat.member && seat.member.credit > 0n
        ? { label: "Refund ready", tone: "text-ink" }
        : { label: "Refunded", tone: "text-secondary" };
    }
    if (view.finished) return { label: "Finished", tone: "text-secondary" };
    if (view.round === 0) return { label: "Seat held", tone: "text-secondary" };
    if (seat.member?.paid) return { label: "Paid this round", tone: "text-moss" };
    if (now > Number(view.deadline)) return { label: "Late", tone: "text-clay" };
    return { label: "Not paid yet", tone: "text-secondary" };
  };

  const open = status === "open";
  const currentStatus = status ?? "open";

  const facts = [
    {
      label: "Pot",
      value: `${formatUsdt(view.contribution * BigInt(view.slots))} USDT`,
      mono: true,
    },
    { label: "Seats", value: `${view.joined} / ${view.slots}`, mono: true },
    { label: "Every", value: formatDuration(Number(view.roundDuration)), mono: false },
    {
      label:
        currentStatus === "open"
          ? "Join closes"
          : currentStatus === "expired"
            ? "Join closed"
            : currentStatus === "cancelled"
              ? "Cancelled"
              : currentStatus === "finished"
                ? "Finished"
                : "Round ends",
      value:
        currentStatus === "open" || currentStatus === "expired"
          ? formatDate(view.joinDeadline)
          : currentStatus === "cancelled"
            ? "Full refunds"
            : currentStatus === "finished"
              ? "-"
              : formatDate(view.deadline),
      mono: false,
    },
  ];

  return (
    <div className="container-shell section-shell">
      <ButtonLink href="/pools" variant="ghost" className="-ml-2">
        <ArrowRight className="h-4 w-4 rotate-180" /> All circles
      </ButtonLink>

      <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex min-h-8 items-center rounded-full border border-line px-3 py-1 text-[13px] font-semibold uppercase tracking-[0.08em] ${STATUS_TONE[currentStatus]}`}
            >
              {STATUS_LABEL[currentStatus]}
            </span>
            <p className="label">Circle {id}</p>
          </div>
          <h1 className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="inline-flex items-baseline gap-2">
              <UsdtLogo size={32} className="shrink-0" />
              <span className="tnum font-mono text-[0.8em] font-normal">
                {formatUsdt(view.contribution)}
              </span>
            </span>
            <span className="text-secondary">each round</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-secondary">
            {open
              ? `${view.joined} of ${view.slots} seats taken. Join by ${formatDate(view.joinDeadline)}.`
              : view.cancelled
                ? "The circle never filled. Members withdraw their own refunds."
                : view.finished
                  ? "All rounds have settled."
                  : view.round === 0
                    ? `${view.joined} of ${view.slots} seats by the deadline.`
                    : `Round ${view.round} of ${view.slots}. ${paidCount} of ${view.active} seats have paid.`}
          </p>
        </div>
        <ButtonLink href="/pools/create" variant="ghost" className="shrink-0">
          Open your own <ArrowRight />
        </ButtonLink>
      </div>

      <dl className="mt-8 grid grid-cols-1 gap-5 border-y border-line py-6 lg:grid-cols-4">
        {facts.map((fact) => (
          <div key={fact.label} className="min-w-0">
            <dt className="label">{fact.label}</dt>
            <dd
              className={`mt-2 text-[15px] text-ink ${fact.mono ? "tnum font-mono" : ""}`}
            >
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
        <section className="card min-w-0 p-5 sm:p-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="label">The circle</p>
              <p className="mt-2 text-[13px] leading-relaxed text-secondary">
                {open
                  ? "Tap an open seat to see its cost."
                  : view.cancelled
                    ? "Refunds are pulled by each member."
                    : view.finished
                      ? "Every payout has been made."
                      : view.round === 0
                        ? "No round ever started."
                        : "The marigold seat takes this round's pot."}
              </p>
            </div>
            {open ? (
              <p className="tnum font-mono text-[13px] text-ink">
                <Countdown target={view.joinDeadline} now={now} doneLabel="Closed" />
              </p>
            ) : null}
          </div>

          <div className="mt-6">
            <SeatRing
              detail={detail}
              now={now}
              selected={selected}
              onSelect={open ? (slot) => setSelected(slot) : undefined}
            />
          </div>

          <RingLegend className="mt-6 justify-center" />

          {view.finished && !view.cancelled ? (
            <p className="mt-5 rounded-xl border border-line p-3 text-[13px] leading-relaxed text-secondary">
              Payouts went out as each round settled. No claim step.
            </p>
          ) : null}
          {view.cancelled ? (
            <p className="mt-5 rounded-xl border border-line p-3 text-[13px] leading-relaxed text-clay">
              Cancelled after the join deadline. Members withdraw their own refunds.
            </p>
          ) : null}
          {view.pool > 0n && !view.finished ? (
            <p className="mt-5 rounded-xl border border-line p-3 text-[13px] leading-relaxed text-secondary">
              <span className="tnum font-mono">{formatUsdt(view.pool)} USDT</span> is held for
              compensation after a default. Any surplus returns to members at the end.
            </p>
          ) : null}

          <div className="mt-6 border-t border-line pt-5 text-[13px] leading-relaxed text-secondary">
            <p>
              Opened by{" "}
              <Link
                href={`/profile/${view.creator}`}
                className="font-mono text-ink underline underline-offset-4"
              >
                {shortAddress(view.creator)}
              </Link>
              {" · "}
              Join deadline {formatDate(view.joinDeadline)}
            </p>
            <p className="scroll-box mt-2 whitespace-nowrap font-mono text-[13px]">
              Contract {ISUSU_ADDRESS} · Circle {id}
            </p>
          </div>
        </section>

        <div className="flex min-w-0 flex-col gap-6">
          <CirclePanel
            detail={detail}
            now={now}
            selected={selected}
            onSelect={setSelected}
          />
          <p className="text-[13px] leading-relaxed text-secondary">
            Actions happen through your agent.{" "}
            <Link href="/rules" className="text-ink underline underline-offset-4">
              Read the rules
            </Link>
            .
          </p>
        </div>
      </div>

      <section className="mt-12">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="label">Seats</p>
            <h2 className="mt-2">Who is in this circle</h2>
          </div>
          <p className="text-[13px] text-secondary">Straight from the contract</p>
        </div>

        <ol className="card mt-5 divide-y divide-line">
          {seats.map((seat) => {
            const state = seatStatus(seat);
            return (
              <li
                key={seat.slot}
                className="grid min-w-0 gap-3 p-4 last:border-b-0 sm:p-5 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center lg:gap-5"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-[13px] ${
                    seat.owner
                      ? seat.member?.defaulted
                        ? "border border-clay bg-cream text-clay"
                        : seat.member?.paid && !view.finished
                          ? "bg-moss text-cream"
                          : "bg-ink text-cream"
                      : "border-2 border-dashed border-line text-secondary"
                  }`}
                >
                  <span className="tnum">{seat.slot}</span>
                </span>
                <div className="min-w-0">
                  <p className="break-anywhere text-[13px] text-ink">
                    {seat.owner ? (
                      <Link
                        href={`/profile/${seat.owner}`}
                        className="font-mono underline underline-offset-4"
                      >
                        {shortAddress(seat.owner)}
                      </Link>
                    ) : (
                      <span className="text-secondary">Open seat</span>
                    )}
                  </p>
                  <p className={`mt-1 text-[13px] leading-relaxed ${state.tone}`}>
                    {state.label}
                    {seat.member &&
                    !view.finished &&
                    seat.member.slot === view.round &&
                    !view.cancelled
                      ? " · takes this round's pot"
                      : ""}
                  </p>
                </div>
                <div className="min-w-0 lg:text-right">
                  <p className="label">Payout</p>
                  <p className="tnum mt-1 font-mono text-[13px] text-ink">
                    R{seat.slot} · {formatUsdt(view.contribution * BigInt(view.slots))}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

function NotFound() {
  return (
    <div className="container-shell section-shell">
      <p className="label text-clay">Not found</p>
      <h1 className="mt-3">This circle does not exist.</h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-secondary">
        The contract has no circle with that number.
      </p>
      <ButtonLink href="/pools" className="mt-8">
        Browse circles <ArrowRight />
      </ButtonLink>
    </div>
  );
}
