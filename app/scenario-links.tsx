"use client";

import Link from "next/link";
import { useState } from "react";

import {
  FAIL_AFTER_MS,
  ISR_REVALIDATE_SECONDS,
  formatTimestamp,
} from "@/lib/repro";

function ActionLink({
  href,
  label,
  description,
}: {
  href: string;
  label: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-full border border-black px-4 py-2 font-medium transition-colors hover:bg-black hover:text-white"
    >
      <span className="block">{label}</span>
      <span className="block text-sm text-zinc-600">{description}</span>
    </Link>
  );
}

export function ScenarioLinks() {
  const [failAt] = useState(() => Date.now() + FAIL_AFTER_MS);
  const dynamicPath = `/dynamic/${failAt}`;
  const isrPath = `/isr/${failAt}`;
  const isrSuspensePath = `/isr-suspense/${failAt}`;

  return (
    <>
      <p className="max-w-3xl text-lg leading-8 text-zinc-700">
        This app generates a timestamped scenario URL. It succeeds before{" "}
        <code className="rounded bg-zinc-100 px-1 py-0.5">
          {formatTimestamp(failAt)}
        </code>{" "}
        and throws after that moment.
      </p>

      <div className="grid gap-4 md:grid-cols-3">
        <ActionLink
          href={dynamicPath}
          label="Dynamic control"
          description="Should 500 after failAt and fire onRequestError."
        />
        <ActionLink
          href={isrPath}
          label="ISR repro"
          description={`Caches once, then revalidates every ${ISR_REVALIDATE_SECONDS}s.`}
        />
        <ActionLink
          href={isrSuspensePath}
          label="ISR + Suspense"
          description="Same ISR flow, but the throw lives inside a Suspense subtree."
        />
      </div>

      <section className="space-y-3 rounded-3xl border border-zinc-200 p-6">
        <h2 className="text-xl font-semibold text-zinc-950">Current links</h2>
        <div className="space-y-2 font-mono text-sm text-zinc-700">
          <div>{dynamicPath}</div>
          <div>{isrPath}</div>
          <div>{isrSuspensePath}</div>
        </div>
      </section>
    </>
  );
}
