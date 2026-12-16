import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { RequestOptions } from "./apiClient";
import { resolveServerPrefetches } from "./resolveServerPrefetches";

/**
 * Builds server-side fetch options forwarding the incoming request's cookies
 * with caching disabled so user-specific data is never shared across users.
 */
export async function getServerRequestOptions(): Promise<RequestOptions> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map(({ name, value }) => `${name}=${value}`)
    .join("; ");

  return {
    cache: "no-store",
    headers: { Cookie: cookieHeader },
  };
}

/**
 * Awaits server-side query fetches, redirecting to login on unauthorized
 * responses and propagating unexpected errors so they are never swallowed.
 */
export async function awaitServerPrefetches(
  promises: Promise<unknown>[],
): Promise<void> {
  await resolveServerPrefetches(promises, () => redirect("/auth/login"));
}
