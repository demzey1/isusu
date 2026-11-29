"use client";

import { createContext, useContext, useEffect, useId, useState } from "react";
import { getAddress, isAddress, type Address } from "viem";

import { formatUsdt } from "@/lib/format";
import { useAgenticWalletChecks } from "@/lib/hooks";

const STORAGE_KEY = "isusu.agenticWalletAddress";

type AgenticWalletValue = {
  address?: Address;
  setAddress: (address?: Address) => void;
  loaded: boolean;
};

const AgenticWalletContext = createContext<AgenticWalletValue | null>(null);

export function AgenticWalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddressState] = useState<Address | undefined>();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && isAddress(saved)) setAddressState(getAddress(saved));
      else if (saved) localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage can be blocked. The field simply starts empty.
    }
    setLoaded(true);
  }, []);

  function setAddress(next?: Address) {
    setAddressState(next);
    try {
      if (next) localStorage.setItem(STORAGE_KEY, next);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // The value still works for this page view.
    }
  }

  return (
    <AgenticWalletContext.Provider value={{ address, setAddress, loaded }}>
      {children}
    </AgenticWalletContext.Provider>
  );
}

export function useAgenticWallet(): AgenticWalletValue {
  const value = useContext(AgenticWalletContext);
  if (!value) throw new Error("useAgenticWallet must be used inside AgenticWalletProvider");
  return value;
}

function CheckTile({
  label,
  value,
  state = "idle",
}: {
  label: string;
  value: string;
  state?: "idle" | "ok" | "warn";
}) {
  const tone = state === "warn" ? "text-clay" : "text-text";
  return (
    <div className="min-w-0 rounded-[10px] border border-line bg-bg px-3 py-2">
      <dt className="text-[14px] font-medium text-muted">{label}</dt>
      <dd className={`tnum mt-0.5 truncate font-mono text-[14px] ${tone}`} title={value}>
        {value}
      </dd>
    </div>
  );
}

function WalletChecks({ address }: { address: Address }) {
  const { data, isLoading, isError } = useAgenticWalletChecks(address);
  const gridClass = "grid grid-cols-3 gap-2";

  if (isLoading) {
    return (
      <dl className={gridClass}>
        {["Agent ID", "USDT", "Allowance"].map((label) => (
          <CheckTile key={label} label={label} value="Checking" />
        ))}
      </dl>
    );
  }

  if (isError || !data) {
    return (
      <dl className={gridClass}>
        <CheckTile label="Checks" value="Unavailable" state="warn" />
      </dl>
    );
  }

  return (
    <dl className={gridClass}>
      <CheckTile
        label="Agent ID"
        value={data.agentIdBalance > 0n ? "Held" : "None"}
        state={data.agentIdBalance > 0n ? "ok" : "warn"}
      />
      <CheckTile label="USDT" value={formatUsdt(data.usdtBalance)} />
      <CheckTile label="Allowance" value={formatUsdt(data.allowance)} />
    </dl>
  );
}

/**
 * The only address input in the app. It lives inside the Agent actions panel,
 * stores a public address, and never connects or signs anything.
 */
export function AgenticWalletField() {
  const { address, setAddress, loaded } = useAgenticWallet();
  const [draft, setDraft] = useState("");
  const inputId = useId();

  useEffect(() => {
    if (loaded && address) setDraft(address);
  }, [loaded, address]);

  const trimmed = draft.trim();
  const invalid = trimmed.length > 0 && !isAddress(trimmed);

  function onChange(value: string) {
    setDraft(value);
    const next = value.trim();
    if (isAddress(next)) setAddress(getAddress(next));
    else setAddress(undefined);
  }

  return (
    <div className="min-w-0">
      <label htmlFor={inputId} className="block text-[14px] font-medium text-text">
        Agentic Wallet address
      </label>
      <input
        id={inputId}
        value={draft}
        onChange={(event) => onChange(event.target.value)}
        placeholder="0x…"
        autoComplete="off"
        spellCheck={false}
        aria-invalid={invalid}
        className="mt-2 h-11 w-full min-w-0 rounded-[10px] border border-line bg-bg px-3 font-mono text-[14px] text-text outline-none transition-colors duration-200 placeholder:text-muted focus:border-text"
      />
      {invalid ? (
        <p className="mt-2 text-[14px] text-clay" role="alert">
          Enter a valid BSC address.
        </p>
      ) : (
        <p className="mt-2 text-[14px] text-muted">
          Public address only. Nothing is connected or signed.
        </p>
      )}

      {address ? (
        <div className="mt-3">
          <WalletChecks address={address} />
        </div>
      ) : (
        <p className="mt-3 text-[14px] leading-relaxed text-muted">
          Add your address to fill in --from and see the read-only chain checks.
        </p>
      )}
    </div>
  );
}
