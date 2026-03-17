import {
  ISR_REVALIDATE_SECONDS,
  formatTimestamp,
  getScenarioData,
} from "@/lib/repro";

export const dynamic = "force-static";
export const revalidate = 5;

type PageProps = {
  params: Promise<{
    failAt: string;
  }>;
};

export default async function IsrPage({ params }: PageProps) {
  const { failAt } = await params;
  const data = await getScenarioData("isr", failAt);

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-16">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">
          ISR repro
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-950">
          This route is cached and background revalidated.
        </h1>
      </div>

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
          <dt className="font-semibold text-zinc-950">Expected after failAt</dt>
          <dd className="text-zinc-700">
            Stale 200 response while background revalidation throws.
          </dd>
        </div>
      </dl>
    </main>
  );
}
