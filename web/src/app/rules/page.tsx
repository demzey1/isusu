import type { Metadata } from "next";

import { ButtonLink } from "@/components/button";
import { ArrowUpRight } from "@/components/icons";
import { ISUSU_ADDRESS, isConfigured } from "@/lib/config";

export const metadata: Metadata = {
  title: "The rules | Isusu",
  description:
    "How an Isusu circle works: seats, collateral, payouts, defaults and refunds.",
};

const CONTRIBUTIONS = [1, 2] as const;
const SEATS = 5;

function tiers(contribution: number) {
  return Array.from({ length: SEATS }, (_, index) => {
    const seat = index + 1;
    const collateral = contribution * (SEATS - seat);
    return {
      seat,
      collateral,
      due: contribution + collateral,
      round: seat,
    };
  });
}

export default function RulesPage() {
  return (
    <div className="container-shell section-shell">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,0.75fr)] lg:items-start lg:gap-14">
        <article className="min-w-0">
          <p className="label">The rules</p>
          <h1 className="mt-4 max-w-3xl">The rules are code. Here they are in words.</h1>
          <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-secondary">
            A fixed group pays the same amount every round. Each member takes the whole pot once, in
            seat order. The contract holds the money and only does what is written here.
          </p>

          <Section n="01" title="Five seats, five rounds">
            <p>
              Every circle has five seats. Each member pays 1 or 2 USDT per round, so every pot is
              exactly 5 or 10 USDT. A round lasts 1, 3 or 7 days, and the circle must fill within 1,
              3 or 7 days of opening.
            </p>
            <p>
              Seat 1 is paid in round 1, seat 2 in round 2, and so on. The circle starts when the
              last seat is taken. Those terms are fixed at creation.
            </p>
          </Section>

          <Section n="02" title="Joining costs round 1 plus collateral">
            <p>
              You pay the round-1 contribution plus collateral, which is the contribution multiplied
              by (5 minus your seat). Collateral covers the payments you still owe after your payout.
              Seat 5 pays none.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {CONTRIBUTIONS.map((contribution) => (
                <div key={contribution} className="min-w-0">
                  <p className="label mb-3">
                    {contribution} USDT each · {contribution * SEATS} USDT pot
                  </p>
                  <div className="card scroll-box">
                    <table className="w-full min-w-max text-left text-[14px]">
                      <thead className="border-b border-line">
                        <tr>
                          <th className="label whitespace-nowrap px-3 py-3 text-left">Seat</th>
                          <th className="label whitespace-nowrap px-3 py-3 text-left">Collateral</th>
                          <th className="label whitespace-nowrap px-3 py-3 text-left">Due</th>
                          <th className="label whitespace-nowrap px-3 py-3 text-left">Pot</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {tiers(contribution).map((row) => (
                          <tr key={row.seat}>
                            <td className="tnum whitespace-nowrap px-3 py-3 font-mono text-ink">
                              {row.seat}
                            </td>
                            <td className="tnum whitespace-nowrap px-3 py-3 font-mono text-secondary">
                              {row.collateral}
                            </td>
                            <td className="tnum whitespace-nowrap px-3 py-3 font-mono text-ink">
                              {row.due}
                            </td>
                            <td className="tnum whitespace-nowrap px-3 py-3 font-mono text-secondary">
                              {row.round}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[14px] leading-relaxed text-secondary">
              Amounts in USDT. Approvals are always for the exact amount of the action.
            </p>
          </Section>

          <Section n="03" title="Everyone pays every round">
            <p>
              Round 1 is paid when you join. After that, every active member pays each round. When
              all active members have paid, the contract sends the whole pot to that round&apos;s seat
              in the same transaction. There is no claim step.
            </p>
            <p>
              After your payout you keep paying the remaining rounds. Your collateral covers you if
              you stop.
            </p>
          </Section>

          <Section n="04" title="Miss a round before your payout, lose the seat">
            <p>
              If you miss a round while still waiting for the pot, the round can be settled after a
              24-hour grace. You lose that seat and your remaining collateral goes to the
              compensation pool.
            </p>
            <p>
              If you miss a round after your payout, the contribution is charged from your collateral.
              If it runs out, the seat defaults.
            </p>
            <p className="border border-clay bg-cream p-4 text-[14px] leading-relaxed text-clay">
              A missed round is not free. Before your payout it costs the seat and all remaining
              collateral.
            </p>
          </Section>

          <Section n="05" title="A default does not stop the circle">
            <p>
              The circle still pays every remaining seat. At the end, the pool first tops up any
              member who received less than they paid in, then shares any surplus by how much each
              member paid. Top-ups can arrive at the end, not instantly.
            </p>
          </Section>

          <Section n="06" title="Not full by the deadline means a full refund">
            <p>
              No one can join after the join window. If the circle is not full by then, anyone can
              cancel it. Each member then withdraws their round-1 payment plus all collateral. A
              cancelled circle never pays a pot.
            </p>
          </Section>

          <Section n="07" title="No admin can touch the money">
            <p>
              The contract has no owner, no pause and no upgrade switch. Money leaves only as a pot
              payout or a member&apos;s own withdrawal. Seats cannot be swapped or sold once the
              circle starts.
            </p>
            <p>
              Creating or joining needs an Agent ID in the wallet you use. Nothing else about you is
              checked.
            </p>
          </Section>
        </article>

        <aside className="card min-w-0 p-5 sm:p-6 lg:sticky lg:top-24">
          <p className="label">Fixed terms</p>
          <dl className="mt-4 space-y-3 text-[14px]">
            {[
              ["Seats", "5"],
              ["Each round", "1 or 2 USDT"],
              ["Pot", "5 or 10 USDT"],
              ["Round length", "1, 3 or 7 days"],
              ["Join window", "1, 3 or 7 days"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3">
                <dt className="text-secondary">{label}</dt>
                <dd className="tnum font-mono text-ink">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 border-t border-line pt-5">
            <p className="label">Read it yourself</p>
            {isConfigured ? (
              <a
                href={`https://bscscan.com/address/${ISUSU_ADDRESS}`}
                target="_blank"
                rel="noreferrer"
                className="scroll-box break-anywhere mt-2 block font-mono text-[14px] leading-relaxed text-ink underline underline-offset-4 hover:text-secondary"
              >
                {ISUSU_ADDRESS}
              </a>
            ) : (
              <p className="mt-2 text-[14px] text-secondary">No contract configured in this build.</p>
            )}
          </div>

          <ButtonLink href="/pools" className="mt-6 w-full">
            Browse circles <ArrowUpRight />
          </ButtonLink>
        </aside>
      </div>
    </div>
  );
}

function Section({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-12 border-t border-line pt-7">
      <div className="flex items-baseline gap-3">
        <span className="tnum font-mono text-[14px] text-secondary">{n}</span>
        <h2 className="min-w-0">{title}</h2>
      </div>
      <div className="mt-4 space-y-4 text-[17px] leading-relaxed text-body [&_strong]:font-semibold [&_strong]:text-ink">
        {children}
      </div>
    </section>
  );
}
