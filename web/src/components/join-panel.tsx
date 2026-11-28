"use client";

import { useMemo } from "react";

import { buildJoinSteps } from "@/lib/calldata";
import { collateralFor, joinCost, payoutDelaySeconds, payoutFor } from "@/lib/circle";
import { formatDuration, formatUsdt } from "@/lib/format";
import { useAgenticWalletChecks } from "@/lib/hooks";
import type { CircleDetail } from "@/lib/types";

import { useAgenticWallet } from "./agentic-wallet";
import { AgentActions } from "./agent-actions";
import { UsdtLogo } from "./usdt-logo";

export function JoinPanel({
  detail,
  selected,
  onSelect,
}: {
  detail: CircleDetail;
  selected: number | null;
  onSelect: (slot: number | null) => void;
}) {
  const { view, seats } = detail;
  const { address } = useAgenticWallet();
  const { data: checks } = useAgenticWalletChecks(address);
  const slot = selected && selected > 0 ? selected : 0;
  const cost = slot ? joinCost(view, slot) : 0n;
  const collateral = slot ? collateralFor(view, slot) : 0n;
  const payout = payoutFor(view);
  const seatsLeft = view.slots - view.joined;

  const steps = useMemo(
    () =>
      slot
        ? buildJoinSteps({
            id: detail.id,
            slot,
            amount: cost,
            allowance: checks?.allowance ?? 0n,
          })
        : [],
    [checks?.allowance, cost, detail.id, slot],
  );

  return (
    <div className="card min-w-0 p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="label">Open seats</p>
          <h2 className="mt-2">Choose your seat</h2>
        </div>
        <span className="tnum font-mono text-[13px] text-secondary">{seatsLeft} left</span>
      </div>

      <p className="mt-3 text-[13px] leading-relaxed text-secondary">
        Seat 1 is paid first. Later seats pay less collateral and wait longer.
      </p>

      <div className="mt-6 grid grid-cols-5 gap-2">
        {seats.map((seat) => {
          const taken = Boolean(seat.owner);
          const isSelected = slot === seat.slot;
          return (
            <button
              key={seat.slot}
              type="button"
              disabled={taken}
              onClick={() => onSelect(seat.slot)}
              aria-pressed={isSelected}
              className={`flex h-12 min-w-0 flex-col items-center justify-center rounded-xl border transition-colors ${
                taken
                  ? "cursor-not-allowed border-line bg-cream text-secondary"
                  : isSelected
                    ? "border-marigold bg-marigold text-ink"
                    : "border-line bg-cream text-ink hover:border-marigold"
              }`}
            >
              <span className="label">{taken ? "Taken" : "Seat"}</span>
              <span className="tnum font-mono text-base leading-tight">{seat.slot}</span>
            </button>
          );
        })}
      </div>

      {slot > 0 ? (
        <>
          <div className="mt-6 rounded-xl border border-line p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <span className="text-[13px] text-secondary">Due today</span>
              <span className="flex items-baseline gap-2 text-ink">
                <UsdtLogo size={16} className="shrink-0" />
                <span className="tnum font-mono text-2xl leading-none">{formatUsdt(cost)}</span>
              </span>
            </div>
            <dl className="mt-5 space-y-3 border-t border-line pt-4 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Round 1</dt>
                <dd className="tnum font-mono text-ink">{formatUsdt(view.contribution)} USDT</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">
                  Collateral ({view.slots - slot} {view.slots - slot === 1 ? "round" : "rounds"})
                </dt>
                <dd className="tnum font-mono text-ink">{formatUsdt(collateral)} USDT</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">You receive</dt>
                <dd className="tnum font-mono text-ink">{formatUsdt(payout)} USDT</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">When</dt>
                <dd className="text-right text-ink">
                  {slot === 1
                    ? "When the circle fills"
                    : `About ${formatDuration(payoutDelaySeconds(view, slot))} after it fills`}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6">
            <AgentActions steps={steps} amountLabel={`${formatUsdt(cost)} USDT`} />
          </div>

          <p className="mt-4 text-[13px] leading-relaxed text-secondary">
            Seats are final once the circle fills. If it never fills, cancel and withdraw everything.
          </p>
        </>
      ) : (
        <p className="mt-6 rounded-xl border border-line p-4 text-[13px] leading-relaxed text-secondary">
          Pick a seat to see the exact cost and copy the request.
        </p>
      )}
    </div>
  );
}
