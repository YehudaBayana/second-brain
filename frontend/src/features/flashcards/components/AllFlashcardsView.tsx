"use client";

import { Alert, Button, Stack, Text, Title } from "@mantine/core";
import Link from "next/link";
import { useGetAllCards } from "../query/useFlashcards";
import { FlashcardList } from "./FlashcardList";
import { ViewSkeleton } from "@/src/components/feedback/ViewSkeleton";
import { FlashcardUploadForm } from "./FlashcardUploadForm";

export function AllFlashcardsView() {
  const query = useGetAllCards();

  if (query.isPending) {
    return <ViewSkeleton view="library" />;
  }

  if (query.isError) {
    return (
      <Alert color="red" variant="light" title="Could not load flashcards">
        <Stack gap="sm">
          <Text>{query.error.message}</Text>
          <Button variant="default" onClick={() => query.refetch()}>
            Try again
          </Button>
        </Stack>
      </Alert>
    );
  }

  return (
    <Stack gap="xl">
      <Stack gap="xs">
        <Text size="xs" fw={700} tt="uppercase" c="indigo.7">
          Flashcards
        </Text>
        <Title order={1}>All flashcards</Title>
        <Text c="dimmed">
          {query.data.length} card{query.data.length === 1 ? "" : "s"} in your
          library.
        </Text>
      </Stack>
      <FlashcardUploadForm />
      {query.data.length > 0 ? (
        <FlashcardList cards={query.data} title={undefined} />
      ) : (
        <Alert variant="light" title="No flashcards yet">
          <Stack gap="sm">
            <Text>Create a standalone card or attach one to a note above.</Text>
            <Button component={Link} href="/library" variant="default" w="fit-content">
              Open library
            </Button>
          </Stack>
        </Alert>
      )}
    </Stack>
  );
}
