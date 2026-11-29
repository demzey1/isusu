"use client";

import { useMemo } from "react";

import {
  buildCancelSteps,
  buildCloseRoundSteps,
  buildContributeSteps,
  buildWithdrawSteps,
} from "@/lib/calldata";
import { formatDate, formatUsdt } from "@/lib/format";
import { useAgenticWalletChecks } from "@/lib/hooks";
import { circleStatus, type CircleDetail } from "@/lib/types";

import { useAgenticWallet } from "./agentic-wallet";
import { AgentActions } from "./agent-actions";
import { CountdownBlocks } from "./countdown";

export function RoundPanel({ detail, now }: { detail: CircleDetail; now: number }) {
  const { view } = detail;
  const { address } = useAgenticWallet();
  const { data: checks } = useAgenticWalletChecks(address);
  const status = circleStatus(view, now);
  const paidCount = detail.seats.filter((seat) => seat.member?.paid).length;
  const overdue = now > 0 && now > Number(view.deadline);
  const closeable = overdue && now > Number(view.deadline) + 86400;

  const withdrawSteps = useMemo(() => buildWithdrawSteps(detail.id), [detail.id]);
  const cancelSteps = useMemo(() => buildCancelSteps(detail.id), [detail.id]);
  const settleSteps = useMemo(() => buildCloseRoundSteps(detail.id), [detail.id]);
  const contributeSteps = useMemo(
    () =>
      buildContributeSteps({
        id: detail.id,
        amount: view.contribution,
        allowance: checks?.allowance ?? 0n,
      }),
    [checks?.allowance, detail.id, view.contribution],
  );

  if (status === "expired") {
    return (
      <div className="card min-w-0 p-5 sm:p-6">
        <p className="label text-clay">Deadline passed</p>
        <h2 className="mt-2">This circle did not fill</h2>
        <p className="mt-3 text-[14px] leading-relaxed text-secondary">
          {view.joined} of {view.slots} seats were taken. Anyone can cancel it. Each member then
          withdraws their full payment and collateral.
        </p>

        <div className="mt-6">
          <AgentActions steps={cancelSteps} />
        </div>

        <div className="mt-6">
          <AgentActions
            steps={withdrawSteps}
            amountLabel={`${formatUsdt(view.contribution)} USDT round 1, plus collateral`}
          />
        </div>
      </div>
    );
  }

  if (status === "cancelled") {
    return (
      <div className="card min-w-0 p-5 sm:p-6">
        <p className="label text-clay">Cancelled</p>
        <h2 className="mt-2">Full refunds are open</h2>
        <p className="mt-3 text-[14px] leading-relaxed text-secondary">
          Payouts never started. Each member pulls back their round-1 payment, collateral and any
          held balance.
        </p>
        <div className="mt-6">
          <AgentActions steps={withdrawSteps} />
        </div>
      </div>
    );
  }

  if (status === "finished") {
    return (
      <div className="card min-w-0 p-5 sm:p-6">
        <p className="label">Complete</p>
        <h2 className="mt-2">Every round has settled</h2>
        <p className="mt-3 text-[14px] leading-relaxed text-secondary">
          Payouts went out automatically as each round closed. Withdraw any returned collateral or
          held payout.
        </p>
        <div className="mt-6">
          <AgentActions steps={withdrawSteps} />
        </div>
      </div>
    );
  }

  return (
    <div className="card min-w-0 p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="label">Round {view.round} of {view.slots}</p>
          <h2 className="mt-2">Keep the circle turning</h2>
        </div>
        <span className="tnum font-mono text-[14px] text-secondary">
          {paidCount}/{view.active} paid
        </span>
      </div>

      <div className="mt-6 rounded-xl border border-line p-4">
        <p className="label">{overdue ? "Round deadline passed" : "This round closes in"}</p>
        <div className="mt-2">
          {overdue ? (
            <p className="text-[14px] leading-relaxed text-clay">
              {closeable
                ? "Anyone can settle this round now. Unpaid seats are defaulted or charged."
                : "It is in the 24 hour grace period."}
            </p>
          ) : (
            <CountdownBlocks target={view.deadline} now={now} />
          )}
        </div>
        <p className="mt-3 text-[14px] leading-relaxed text-secondary">
          Ends {formatDate(view.deadline)}. Seat {view.round} receives{" "}
          {formatUsdt(view.contribution * BigInt(view.active))} USDT.
        </p>
      </div>

      <div className="mt-6">
        <AgentActions
          steps={contributeSteps}
          amountLabel={`${formatUsdt(view.contribution)} USDT`}
        />
      </div>

      {overdue && closeable ? (
        <div className="mt-6">
          <AgentActions steps={settleSteps} />
        </div>
      ) : null}

      <div className="mt-6">
        <AgentActions steps={withdrawSteps} />
      </div>

      <p className="mt-4 text-[14px] leading-relaxed text-secondary">
        A wallet without a seat can still copy a request. The contract rejects actions that do not
        apply to it. Read the rules before acting.
      </p>
    </div>
  );
}
