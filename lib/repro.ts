export const FAIL_AFTER_MS = 30_000;
export const ISR_REVALIDATE_SECONDS = 5;
export const SUSPENSE_DELAY_MS = 25;

export type ScenarioMode = "dynamic" | "isr" | "isr-suspense";

export function formatTimestamp(value: number) {
  return new Date(value).toISOString();
}

export function parseFailAt(rawFailAt: string) {
  const failAt = Number.parseInt(rawFailAt, 10);

  if (!Number.isFinite(failAt)) {
    throw new Error(`Invalid failAt value: ${rawFailAt}`);
  }

  return failAt;
}

export async function getScenarioData(mode: ScenarioMode, rawFailAt: string) {
  const failAt = parseFailAt(rawFailAt);
  const renderedAt = Date.now();

  if (renderedAt >= failAt) {
    throw new Error(
      `[${mode}] simulated upstream failure after ${formatTimestamp(
        failAt
      )}; render attempted at ${formatTimestamp(renderedAt)}`
    );
  }

  return {
    mode,
    failAt,
    renderedAt,
  };
}

export async function waitForSuspenseBoundary(delayMs = SUSPENSE_DELAY_MS) {
  await new Promise((resolve) => setTimeout(resolve, delayMs));
}
