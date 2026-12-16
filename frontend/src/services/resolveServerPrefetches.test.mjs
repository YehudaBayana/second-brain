import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith(".") && context.parentURL) {
      const parentPath = fileURLToPath(context.parentURL);
      for (const ext of [".ts", ".tsx"]) {
        const candidate = new URL(specifier + ext, pathToFileURL(parentPath));
        if (existsSync(candidate)) {
          return nextResolve(candidate.href, context);
        }
      }
    }
    return nextResolve(specifier, context);
  },
});

const { ApiError } = await import("./http/ApiError.ts");
const { resolveServerPrefetches } = await import(
  "./resolveServerPrefetches.ts"
);

test("resolveServerPrefetches completes when all prefetches succeed", async () => {
  let unauthorizedCalled = false;
  await resolveServerPrefetches(
    [Promise.resolve("ok"), Promise.resolve(42)],
    () => {
      unauthorizedCalled = true;
      throw new Error("NEXT_REDIRECT");
    },
  );
  assert.equal(unauthorizedCalled, false);
});

test("resolveServerPrefetches triggers redirect handler on 401 ApiError", async () => {
  await assert.rejects(
    () =>
      resolveServerPrefetches(
        [Promise.reject(new ApiError(401, "authentication required"))],
        () => {
          throw new Error("NEXT_REDIRECT:/auth/login");
        },
      ),
    /NEXT_REDIRECT:\/auth\/login/,
  );
});

test("resolveServerPrefetches propagates non-401 errors instead of swallowing them", async () => {
  await assert.rejects(
    () =>
      resolveServerPrefetches(
        [Promise.reject(new ApiError(500, "internal server error"))],
        () => {
          throw new Error("NEXT_REDIRECT");
        },
      ),
    (err) => err instanceof ApiError && err.status === 500,
  );
});
