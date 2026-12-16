import { dehydrate } from "@tanstack/react-query";
import { createServerQueryClient } from "@/src/config/query";
import {
  awaitServerPrefetches,
  getServerRequestOptions,
} from "@/src/services/serverRequest";
import { flashcardQueries } from "../query/useFlashcards";

export async function prefetchAllFlashcards() {
  const requestOptions = await getServerRequestOptions();
  const queryClient = createServerQueryClient();

  await awaitServerPrefetches([
    queryClient.fetchQuery(flashcardQueries.all(requestOptions)),
  ]);

  return dehydrate(queryClient);
}
