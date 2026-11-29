"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";

import { executeCommand, previewCommand, type AgentStep } from "@/lib/calldata";

import { AgenticWalletField, useAgenticWallet } from "./agentic-wallet";
import { btnSecondary } from "./button";
import { Check, Copy } from "./icons";

export const AGENT_WRAPPER =
  "Use my Agentic Wallet on BSC (chain 56). Developer Mode must be on. Run these steps in order. For each step run the preview, show me the parsed transaction and any risks, wait for my yes, then run execute with the requestId. Do not skip a confirmation.";

export const DAILY_LIMIT_NOTE =
  "Set the Developer Mode daily limit in the Binance App high enough for the amount.";

/**
 * The only action surface. It never connects a wallet. It renders literal
 * Developer Mode commands, and the agent still previews and confirms each one.
 */
export function AgentActions({
  steps,
  amountLabel,
}: {
  steps: AgentStep[];
  amountLabel?: string;
}) {
  const pathname = usePathname();
  const { address } = useAgenticWallet();
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  const copyText = useMemo(() => {
    const lines: string[] = [AGENT_WRAPPER, DAILY_LIMIT_NOTE];
    if (amountLabel) lines.push(`Amount: ${amountLabel}`);
    steps.forEach((step, index) => {
      lines.push(
        `Step ${index + 1}: ${step.title}`,
        step.detail,
        `Contract: ${step.to}`,
        previewCommand({ wallet: address, to: step.to, inputData: step.inputData }),
        executeCommand(),
      );
    });
    return lines.join("\n");
  }, [address, amountLabel, steps]);

  useEffect(() => {
    setCopied(false);
    setFailed(false);
  }, [pathname]);

  useEffect(() => {
    if (!copied && !failed) return;
    const timer = setTimeout(() => {
      setCopied(false);
      setFailed(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, [copied, failed]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(copyText);
      setFailed(false);
      setCopied(true);
    } catch {
      setCopied(false);
      setFailed(true);
    }
  }

  return (
    <aside className="card min-w-0 p-5 sm:p-6">
      <h2 className="text-[18px] font-semibold text-text">Agent actions</h2>

      <p className="mt-2 text-[15px] leading-relaxed text-muted">{AGENT_WRAPPER}</p>

      <div className="mt-5 border-t border-line pt-5">
        <AgenticWalletField />
      </div>

      {amountLabel ? (
        <p className="mt-5 flex items-baseline justify-between gap-3 border-y border-line py-3 text-[15px]">
          <span className="text-muted">Exact cost</span>
          <span className="tnum font-mono text-text">{amountLabel}</span>
        </p>
      ) : null}

      <ol className="mt-5 space-y-5">
        {steps.map((step, index) => (
          <li key={`${step.title}-${index}`} className="min-w-0">
            <p className="text-[15px] font-semibold text-text">
              Step {index + 1}: {step.title}
            </p>
            <p className="mt-1 text-[14px] leading-relaxed text-muted">{step.detail}</p>
            <p className="scroll-box mt-2 font-mono text-[14px] text-muted">
              <span className="whitespace-nowrap">Contract: {step.to}</span>
            </p>
            <pre className="scroll-box mt-2 max-h-64 rounded-[10px] border border-line bg-bg p-3 font-mono text-[14px] leading-relaxed text-text">
              <span className="whitespace-nowrap">
                {previewCommand({ wallet: address, to: step.to, inputData: step.inputData })}
                {"\n"}
                {executeCommand()}
              </span>
            </pre>
          </li>
        ))}
      </ol>

      <p className="mt-5 rounded-[10px] border border-line bg-bg p-3 text-[14px] leading-relaxed text-muted">
        {DAILY_LIMIT_NOTE}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" onClick={copy} className={btnSecondary}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy all"}
        </button>
        <span className="text-[14px] leading-relaxed text-muted">
          Preview and confirmation stay with your agent.
        </span>
      </div>

      {failed ? (
        <p className="mt-3 text-[14px] text-clay" role="alert">
          Copy failed. Select the text and copy it manually.
        </p>
      ) : null}
    </aside>
  );
}
