import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  HydrationBoundary,
  QueryClient,
  QueryClientProvider,
  dehydrate,
  useQuery,
} from "@tanstack/react-query";
import {
  QUERY_STALE_TIME_MS,
  createServerQueryClient,
} from "../../../config/query.ts";
import { authKeys, dashboardKeys, noteKeys, reviewKeys, topicKeys } from "../../../services/keys.ts";

function renderApp({
  outerState,
  innerState,
  shellReadsTopics = false,
}) {
  function Shell({ children }) {
    const user = useQuery({
      queryKey: authKeys.me(),
      queryFn: async () => null,
    });
    const stats = useQuery({
      queryKey: dashboardKeys.stats(),
      queryFn: async () => null,
    });
    const topics = shellReadsTopics
      ? // eslint-disable-next-line react-hooks/rules-of-hooks
        useQuery({
          queryKey: topicKeys.list(),
          queryFn: async () => [],
        })
      : null;

    return createElement(
      "div",
      {
        "data-shell-pending": String(
          user.isPending || stats.isPending || Boolean(topics?.isPending),
        ),
      },
      children,
    );
  }

  function DashboardPageView() {
    const notes = useQuery({
      queryKey: noteKeys.list(),
      queryFn: async () => [],
    });
    const topics = useQuery({
      queryKey: topicKeys.list(),
      queryFn: async () => [],
    });
    const stats = useQuery({
      queryKey: dashboardKeys.stats(),
      queryFn: async () => null,
    });

    const isPending = notes.isPending || topics.isPending || stats.isPending;
    return createElement(
      "section",
      { "data-page-pending": String(isPending) },
      isPending ? "skeleton" : "content",
    );
  }

  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: QUERY_STALE_TIME_MS, retry: 0 } },
  });

  return renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client },
      createElement(
        HydrationBoundary,
        { state: outerState },
        createElement(
          Shell,
          null,
          createElement(
            HydrationBoundary,
            { state: innerState },
            createElement(DashboardPageView),
          ),
        ),
      ),
    ),
  );
}

test("SSR renders content without pending state when shell hydrates stats and closed assistant does not register topics", () => {
  const outerClient = createServerQueryClient();
  outerClient.setQueryData(authKeys.me(), {
    user: { id: "u1", email: "test@example.com" },
  });
  outerClient.setQueryData(dashboardKeys.stats(), {
    notes: 1,
    cards: 2,
    dueToday: 1,
    topics: 1,
  });

  const innerClient = createServerQueryClient();
  innerClient.setQueryData(noteKeys.list(), [{ id: "n1" }]);
  innerClient.setQueryData(topicKeys.list(), [{ id: "t1", name: "React" }]);
  innerClient.setQueryData(dashboardKeys.stats(), {
    notes: 1,
    cards: 2,
    dueToday: 1,
    topics: 1,
  });

  const html = renderApp({
    outerState: dehydrate(outerClient),
    innerState: dehydrate(innerClient),
    shellReadsTopics: false,
  });

  assert.match(html, /data-shell-pending="false"/);
  assert.match(html, /data-page-pending="false"/);
  assert.match(html, />content</);
  assert.doesNotMatch(html, />skeleton</);
});

test("SSR falls back to pending if outer shell registers an unhydrated query before inner HydrationBoundary", () => {
  const outerClient = createServerQueryClient();
  outerClient.setQueryData(authKeys.me(), {
    user: { id: "u1", email: "test@example.com" },
  });
  outerClient.setQueryData(dashboardKeys.stats(), {
    notes: 1,
    cards: 2,
    dueToday: 1,
    topics: 1,
  });

  const innerClient = createServerQueryClient();
  innerClient.setQueryData(noteKeys.list(), [{ id: "n1" }]);
  innerClient.setQueryData(topicKeys.list(), [{ id: "t1", name: "React" }]);
  innerClient.setQueryData(dashboardKeys.stats(), {
    notes: 1,
    cards: 2,
    dueToday: 1,
    topics: 1,
  });

  const html = renderApp({
    outerState: dehydrate(outerClient),
    innerState: dehydrate(innerClient),
    shellReadsTopics: true,
  });

  assert.match(html, /data-page-pending="true"/);
});

test("clearing QueryClient on logout removes all user-specific queries", () => {
  const client = createServerQueryClient();
  client.setQueryData(authKeys.me(), {
    user: { id: "u1", email: "user1@example.com" },
  });
  client.setQueryData(noteKeys.list(), [{ id: "n1", title: "Secret note" }]);
  client.setQueryData(topicKeys.list(), [{ id: "t1", name: "Topic" }]);
  client.setQueryData(dashboardKeys.stats(), {
    notes: 1,
    cards: 1,
    dueToday: 1,
    topics: 1,
  });
  client.setQueryData(reviewKeys.dueCards(), [{ id: "c1" }]);

  client.clear();

  assert.equal(client.getQueryData(authKeys.me()), undefined);
  assert.equal(client.getQueryData(noteKeys.list()), undefined);
  assert.equal(client.getQueryData(topicKeys.list()), undefined);
  assert.equal(client.getQueryData(dashboardKeys.stats()), undefined);
  assert.equal(client.getQueryData(reviewKeys.dueCards()), undefined);
});
