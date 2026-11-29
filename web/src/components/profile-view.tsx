"use client";

import Link from "next/link";
import type { Address } from "viem";

import { ButtonLink } from "@/components/button";
import { ArrowRight, ArrowUpRight } from "@/components/icons";
import { formatUsdt } from "@/lib/format";
import { useNow, useProfile } from "@/lib/hooks";
import { circleStatus, STATUS_LABEL, type CircleStatus } from "@/lib/types";

const STATUS_TONE: Record<CircleStatus, string> = {
  open: "text-ink",
  active: "text-ink",
  finished: "text-secondary",
  cancelled: "text-clay",
  expired: "text-clay",
};

function netLabel(net: bigint) {
  const abs = net < 0n ? -net : net;
  return `${net > 0n ? "+" : net < 0n ? "-" : ""}${formatUsdt(abs)}`;
}

export function ProfileView({ address }: { address: Address }) {
  const now = useNow();
  const { entries, stats, isLoading, isError } = useProfile(address);

  return (
    <div className="container-shell section-shell">
      <ButtonLink href="/pools" variant="ghost" className="-ml-2">
        <ArrowRight className="h-4 w-4 rotate-180" /> All circles
      </ButtonLink>

      <div className="mt-8 min-w-0">
        <p className="label">On-chain record</p>
        <h1 className="mt-4">Circle history</h1>
        <p className="scroll-box mt-4 whitespace-nowrap font-mono text-[14px] text-secondary">
          {address}
        </p>
      </div>

      <dl className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-4">
        {[
          { label: "Circles joined", value: String(stats.circles) },
          { label: "Completed", value: String(stats.completed) },
          { label: "Defaults", value: String(stats.defaults) },
          { label: "Pots received", value: formatUsdt(stats.received) },
        ].map((stat) => (
          <div key={stat.label} className="card min-w-0 p-5">
            <dt className="label">{stat.label}</dt>
            <dd className="tnum mt-2 font-mono text-2xl text-ink">{stat.value}</dd>
          </div>
        ))}
      </dl>

      {stats.refundable > 0n ? (
        <div className="card mt-4 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="label">Ready to withdraw</p>
            <p className="tnum mt-2 font-mono text-2xl text-ink">
              {formatUsdt(stats.refundable)} USDT
            </p>
          </div>
          <p className="max-w-md text-[14px] leading-relaxed text-secondary">
            Open the circle below and copy the withdraw request. Money is always pulled by you.
          </p>
        </div>
      ) : null}

      <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h2>Seats</h2>
        <p className="text-[14px] text-secondary">Newest first</p>
      </div>

      {isLoading ? (
        <p className="card mt-6 p-6 text-[14px] text-secondary">Reading seats from the chain.</p>
      ) : isError ? (
        <p className="mt-6 border border-clay bg-cream p-5 text-[14px] leading-relaxed text-clay">
          Could not read the contract right now. Check the RPC and try again.
        </p>
      ) : entries.length === 0 ? (
        <div className="card mt-6 p-8 text-center sm:p-12">
          <p className="font-display text-2xl text-ink">No seats in this record.</p>
          <p className="mx-auto mt-3 max-w-md text-[17px] leading-relaxed text-secondary">
            This wallet has not joined a circle on this contract yet.
          </p>
          <ButtonLink href="/pools" className="mt-6">
            Browse circles <ArrowRight />
          </ButtonLink>
        </div>
      ) : (
        <ol className="mt-6 space-y-4">
          {entries.map((entry) => {
            const status = circleStatus(entry.view, now || Math.floor(Date.now() / 1000));
            const net = entry.member.received - entry.member.deposited;
            const settled = status === "finished" || status === "cancelled";
            const showCredit = settled && entry.member.credit > 0n;
            const showNet = settled && !showCredit && net !== 0n;
            return (
              <li key={entry.id} className="min-w-0">
                <Link
                  href={`/pools/${entry.id}`}
                  className="card group flex flex-col gap-4 p-4 transition-colors hover:border-ink/30 sm:p-5 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-mono text-sm ${
                        entry.member.defaulted
                          ? "border border-clay bg-cream text-clay"
                          : entry.member.paid
                            ? "bg-moss text-cream"
                            : "border border-line bg-cream text-secondary"
                      }`}
                    >
                      <span className="tnum">{entry.member.slot}</span>
                    </span>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-xl text-ink">Circle #{entry.id}</span>
                        <span
                          className={`inline-flex min-h-6 items-center rounded-full border border-line px-2 py-0.5 text-[14px] font-semibold uppercase tracking-[0.08em] ${STATUS_TONE[status]}`}
                        >
                          {STATUS_LABEL[status]}
                        </span>
                        {entry.member.defaulted ? (
                          <span className="inline-flex min-h-6 items-center rounded-full border border-clay px-2 py-0.5 text-[14px] font-semibold uppercase tracking-[0.08em] text-clay">
                            Defaulted
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-1 text-[14px] leading-relaxed text-secondary">
                        Seat {entry.member.slot} · {formatUsdt(entry.view.contribution)} USDT each
                        round · {entry.view.slots} seats
                      </p>
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-6 lg:justify-end">
                    <div className="min-w-0 lg:text-right">
                      <p className="label">Paid in / out</p>
                      <p className="tnum mt-1 font-mono text-[14px] text-ink">
                        {formatUsdt(entry.member.deposited)} / {formatUsdt(entry.member.received)}
                      </p>
                      {showCredit ? (
                        <p className="tnum mt-1 font-mono text-[14px] text-ink">
                          {formatUsdt(entry.member.credit)} to withdraw
                        </p>
                      ) : null}
                      {showNet ? (
                        <p className="tnum mt-1 font-mono text-[14px] text-secondary">
                          {netLabel(net)} net
                        </p>
                      ) : null}
                    </div>
                    <ArrowUpRight className="mb-1 h-4 w-4 shrink-0 text-secondary transition-colors group-hover:text-ink" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
