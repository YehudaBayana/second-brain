"use client";

import {
  Button,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { Icon } from "@/src/components/Icon";
import { NoteCard } from "@/src/features/notes/components/NoteCard";
import { useGetNotes, useGetTopics } from "../query/useNotes";
import { ViewSkeleton } from "@/src/components/feedback/ViewSkeleton";
import { QueryErrorAlert } from "@/src/components/feedback/QueryErrorAlert";
import { useOpenStudyAssistant } from "@/src/features/assistant/components/StudyAssistantContext";

/**
 * NotesView
 * Dedicated view displaying all saved notes in the user's personal knowledge base.
 * Hook-driven with zero required props.
 */
export function NotesView() {
  const notesQuery = useGetNotes();
  const topicsQuery = useGetTopics();
  const openStudyAssistant = useOpenStudyAssistant();
  const notes = notesQuery.data ?? [];

  const isLoading = notesQuery.isPending || topicsQuery.isPending;
  const queryError = [notesQuery.error, topicsQuery.error].find(
    (err) => err instanceof Error,
  );

  if (isLoading) {
    return <ViewSkeleton view="notes" />;
  }

  if (queryError) {
    return (
      <QueryErrorAlert
        title="Could not load your notes"
        message={queryError.message}
        onRetry={() =>
          void Promise.all([notesQuery.refetch(), topicsQuery.refetch()])
        }
      />
    );
  }

  return (
    <Stack gap="xl">
      <Group justify="space-between" align="center" gap="lg" wrap="wrap">
        <Stack gap="xs">
          <Text size="xs" fw={700} tt="uppercase" c="indigo.7">
            Your personal knowledge base
          </Text>
          <Title order={1}>All notes</Title>
        </Stack>
        <Button
          onClick={openStudyAssistant}
          leftSection={<Icon name="plus" size={16} />}
        >
          Add a note
        </Button>
      </Group>

      {notes.length > 0 ? (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </SimpleGrid>
      ) : (
        <Paper>
          <Stack align="center" ta="center" gap="sm" py="xl">
            <ThemeIcon size={56} variant="light" color="indigo">
              <Icon name="book" size={22} />
            </ThemeIcon>
            <Title order={3}>Your notes are ready for its first idea.</Title>
            <Text c="dimmed">
              Start with a question or something you just learned.
            </Text>
            <Button onClick={openStudyAssistant}>
              Create your first note
            </Button>
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}

export default NotesView;
