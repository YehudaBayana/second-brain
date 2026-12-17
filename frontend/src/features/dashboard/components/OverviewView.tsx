"use client";

import { Button, Group, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import Link from "next/link";
import { Icon } from "@/src/components/Icon";
import { NoteCard } from "@/src/features/notes/components/NoteCard";
import { useDashboard } from "@/src/features/dashboard/hooks/useDashboard";
import { ViewSkeleton } from "@/src/components/feedback/ViewSkeleton";
import { QueryErrorAlert } from "@/src/components/feedback/QueryErrorAlert";

/**
 * OverviewView
 * Clean, hook-driven dashboard for the main learning overview.
 */
export function OverviewView() {
  const { greetingName, notes, isLoading, errorMessage, refetch } =
    useDashboard();

  if (isLoading) {
    return <ViewSkeleton view="overview" />;
  }

  if (errorMessage) {
    return (
      <QueryErrorAlert
        title="Could not load overview"
        message={errorMessage}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <Stack gap="xl">
      <Group justify="space-between" align="center" gap="lg" wrap="wrap">
        <Stack gap="xs">
          <Text size="xs" fw={700} tt="uppercase" c="indigo.7">
            Your knowledge, in one place
          </Text>
          <Title order={1}>Good to see you, {greetingName}.</Title>
          <Text c="dimmed" maw={640}>
            Keep following your curiosity. We’ll help the good ideas stick.
          </Text>
        </Stack>
        <Button
          component={Link}
          href="/library"
          variant="default"
          leftSection={<Icon name="library" size={16} />}
        >
          Browse library
        </Button>
      </Group>

      {notes.length > 0 ? (
        <Stack gap="md">
          <Group justify="space-between" align="flex-end">
            <Stack gap={4}>
              <Text size="xs" fw={700} tt="uppercase" c="indigo.7">
                Recently added
              </Text>
              <Title order={2}>Fresh in your mind</Title>
            </Stack>
            <Button
              component={Link}
              href="/library"
              variant="default"
              size="sm"
              rightSection={<Icon name="arrow" size={14} />}
            >
              View all {notes.length} notes
            </Button>
          </Group>
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
            {notes.slice(0, 3).map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </SimpleGrid>
        </Stack>
      ) : null}
    </Stack>
  );
}

export default OverviewView;
