import { Suspense } from "react";

import {
  ISR_REVALIDATE_SECONDS,
  SUSPENSE_DELAY_MS,
  formatTimestamp,
  getScenarioData,
  waitForSuspenseBoundary,
} from "@/lib/repro";

export const dynamic = "force-static";
export const revalidate = 5;

type PageProps = {
  params: Promise<{
    failAt: string;
  }>;
};

async function SuspendedPayload({ failAt }: { failAt: string }) {
  await waitForSuspenseBoundary();
  const data = await getScenarioData("isr-suspense", failAt);

  return (
    <dl className="grid gap-4 rounded-3xl border border-zinc-200 p-6 text-sm sm:grid-cols-2">
      <div>
        <dt className="font-semibold text-zinc-950">Cached render at</dt>
        <dd className="text-zinc-700">{formatTimestamp(data.renderedAt)}</dd>
      </div>
      <div>
        <dt className="font-semibold text-zinc-950">Fails after</dt>
        <dd className="text-zinc-700">{formatTimestamp(data.failAt)}</dd>
      </div>
      <div>
        <dt className="font-semibold text-zinc-950">Revalidation interval</dt>
        <dd className="text-zinc-700">{ISR_REVALIDATE_SECONDS}s</dd>
      </div>
      <div>
        <dt className="font-semibold text-zinc-950">Suspense delay</dt>
        <dd className="text-zinc-700">{SUSPENSE_DELAY_MS}ms before throw check</dd>
      </div>
      <div className="sm:col-span-2">
        <dt className="font-semibold text-zinc-950">Expected after failAt</dt>
        <dd className="text-zinc-700">
          Stale 200 response while a component inside a Suspense boundary throws
          during background revalidation.
        </dd>
      </div>
    </dl>
  );
}

function SuspenseFallback() {
  return (
    <div className="rounded-3xl border border-dashed border-zinc-300 p-6 text-sm text-zinc-600">
      Waiting for the Suspense subtree to resolve.
    </div>
  );
}

export default async function IsrSuspensePage({ params }: PageProps) {
  const { failAt } = await params;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-16">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">
          ISR Suspense repro
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-950">
          This route throws from inside an async Suspense subtree.
        </h1>
        <p className="text-zinc-700">
          The page shell is static, and the failing work lives inside a child
          component wrapped by <code>{"<Suspense>"}</code>.
        </p>
      </div>

      <Suspense fallback={<SuspenseFallback />}>
        <SuspendedPayload failAt={failAt} />
      </Suspense>
    </main>
  );
}
