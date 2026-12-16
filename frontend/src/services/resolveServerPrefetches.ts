import { ApiError } from "./http/ApiError";

/**
 * Awaits server-side query fetches, invoking onUnauthorized on 401 responses
 * and propagating unexpected errors so failed prefetches are never swallowed.
 */
export async function resolveServerPrefetches(
  promises: Promise<unknown>[],
  onUnauthorized: () => never,
): Promise<void> {
  try {
    await Promise.all(promises);
  } catch (error) {
    if (error instanceof ApiError && error.isUnauthorized) {
      onUnauthorized();
    }
    throw error;
  }
}
