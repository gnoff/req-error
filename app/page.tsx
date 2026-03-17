import { ISR_REVALIDATE_SECONDS } from "@/lib/repro";
import { ScenarioLinks } from "@/app/scenario-links";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-8 px-6 py-16">
      <div className="space-y-4">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">
          Next.js request error repro
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-950">
          Compare `force-dynamic` errors against background ISR revalidation.
        </h1>
      </div>

      <ScenarioLinks />

      <section className="space-y-3 rounded-3xl border border-zinc-200 bg-zinc-50 p-6">
        <h2 className="text-xl font-semibold text-zinc-950">How to verify</h2>
        <ol className="list-decimal space-y-2 pl-5 text-zinc-700">
          <li>Open all three links before the displayed fail time.</li>
          <li>
            Wait until after fail time. For the ISR routes, also wait at least{" "}
            <code>{ISR_REVALIDATE_SECONDS}s</code> after the first successful
            request so the cache entry is stale.
          </li>
          <li>
            Refresh the dynamic link. It should return a 500 and emit an{" "}
            <code>[instrumentation.onRequestError]</code> log line.
          </li>
          <li>
            Refresh the ISR link. It should keep serving the stale 200 page.
            If the reported bug is present, you will see the render failure in
            runtime logs but no{" "}
            <code>[instrumentation.onRequestError]</code> line for that
            background revalidation.
          </li>
          <li>
            Refresh the ISR + Suspense link. It should also keep serving stale
            200 content while the failing work happens inside the Suspense
            subtree.
          </li>
        </ol>
      </section>
    </main>
  );
}
