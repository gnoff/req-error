import type { Instrumentation } from "next";

export function register() {
  console.log(`[instrumentation.register] at ${new Date().toISOString()}`);
}

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context
) => {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);

  console.error(
    `[instrumentation.onRequestError] ${JSON.stringify({
      at: new Date().toISOString(),
      method: request.method,
      path: request.path,
      routePath: context.routePath,
      routeType: context.routeType,
      routerKind: context.routerKind,
      revalidateReason: context.revalidateReason ?? null,
      error: message,
    })}`
  );
};
