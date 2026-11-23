import { cookies } from "next/headers";
import { dehydrate, QueryClient } from "@tanstack/react-query";
import { FlashcardService } from "../api/FlashcardService";
import { flashcardKeys } from "@/src/services/keys";

export async function prefetchAllFlashcards() {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map(({ name, value }) => `${name}=${value}`)
    .join("; ");
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 5 * 60 * 1000, retry: 0 } },
  });

  await queryClient.prefetchQuery({
    queryKey: flashcardKeys.allCards(),
    queryFn: () =>
      new FlashcardService().getAllCards({
        cache: "no-store",
        headers: { Cookie: cookieHeader },
      }),
  });

  return dehydrate(queryClient);
}
