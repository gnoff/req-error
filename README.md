# ISR `onRequestError` Repro

This repo is a minimal App Router repro for comparing:

- `force-dynamic` request failures
- `force-static` ISR background revalidation failures
- `force-static` ISR failures that occur inside a `Suspense` subtree

Both routes use the same time-based failure input. The URL contains a `failAt`
timestamp in milliseconds. Before that time, the render succeeds. After that
time, the shared data loader throws.

## Routes

- `/dynamic/[failAt]`
  - `dynamic = "force-dynamic"`
  - expected result after `failAt`: request returns `500` and
    `instrumentation.onRequestError` logs
- `/isr/[failAt]`
  - `dynamic = "force-static"`
  - `revalidate = 5`
  - expected result after `failAt`: stale `200` is served while background
    revalidation throws
- `/isr-suspense/[failAt]`
  - `dynamic = "force-static"`
  - `revalidate = 5`
  - the page shell wraps an async child in `<Suspense>`
  - expected result after `failAt`: stale `200` is served while the Suspense
    subtree throws during background revalidation

The root page `/` generates fresh links for both scenarios using
`Date.now() + 30_000`.

## Local verification

Run the app in production mode:

```bash
pnpm build
pnpm start
```

Then:

1. Open `/` and copy the generated `dynamic`, `isr`, and `isr-suspense` URLs.
2. Visit all three URLs before the displayed fail time.
3. Wait until the fail time has passed.
4. For the ISR routes, also wait at least 5 seconds after the first successful
   request so the cached page is stale.
5. Refresh the dynamic URL.
   - Expected: `500`
   - Expected log: `[instrumentation.onRequestError] ...`
6. Refresh the ISR URL.
   - Expected response: stale `200`
   - Bug present: render failure appears in runtime logs, but there is no
     `[instrumentation.onRequestError] ...` line for that background
     revalidation
7. Refresh the ISR + Suspense URL.
   - Expected response: stale `200`
   - Bug present: render failure appears in runtime logs, but there is no
     `[instrumentation.onRequestError] ...` line for that background
     revalidation from within the Suspense subtree

## Vercel verification

Deploy the repo as-is. Then repeat the same request order against the deployed
URL.

What to check:

- Runtime logs should show the simulated render error for all scenarios after
  `failAt`
- The dynamic route should also emit the
  `[instrumentation.onRequestError]` line
- If the reported bug is real, either ISR route will not emit that line during
  background revalidation even though the render error is present in logs

This repo does not include Datadog or `@vercel/otel`. It focuses on proving the
framework-level symptom first: whether `onRequestError` fires for stale
revalidation failures.
