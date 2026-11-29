import type { Metadata } from "next";
import { isAddress } from "viem";

import { ButtonLink } from "@/components/button";
import { ArrowRight } from "@/components/icons";
import { ProfileView } from "@/components/profile-view";

export const metadata: Metadata = {
  title: "Circle record | Isusu",
  description: "Every seat this wallet has taken, read straight from the contract.",
};

export default async function ProfilePage({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;

  if (!isAddress(address)) {
    return (
      <div className="container-shell section-shell">
        <p className="label text-clay">Not an address</p>
        <h1 className="mt-4 max-w-2xl">That link does not point to a wallet.</h1>
        <p className="mt-6 text-[17px] leading-relaxed text-secondary">
          A profile link looks like{" "}
          <span className="scroll-box whitespace-nowrap font-mono text-[14px] text-ink">
            /profile/0x…
          </span>
          .
        </p>
        <ButtonLink href="/pools" className="mt-8">
          Browse circles <ArrowRight />
        </ButtonLink>
      </div>
    );
  }

  return <ProfileView address={address} />;
}
