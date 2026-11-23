"use client";

import { Badge, Group, Paper, Stack, Text } from "@mantine/core";
import type { Flashcard } from "../model/types";

interface FlashcardCardProps {
  card: Flashcard;
  revealed?: boolean;
  interactive?: boolean;
  onToggle?: () => void;
}

export function FlashcardCard({
  card,
  revealed = true,
  interactive = false,
  onToggle,
}: FlashcardCardProps) {
  return (
    <Paper
      component="article"
      p="md"
      bg="gray.0"
      onClick={interactive ? onToggle : undefined}
    >
      <Stack gap="sm">
        <Group justify="space-between" align="flex-start">
          {card.topicName ? (
            <Badge variant="light" color="indigo">
              {card.topicName}
            </Badge>
          ) : (
            <Badge variant="light" color="gray">
              Standalone
            </Badge>
          )}
          {interactive ? (
            <Text size="xs" c="dimmed">
              Click to {revealed ? "hide" : "reveal"}
            </Text>
          ) : null}
        </Group>
        <Stack gap={4}>
          <Text size="xs" fw={700} tt="uppercase" c="dimmed">
            Question
          </Text>
          <Text>{card.frontQuestion}</Text>
        </Stack>
        {revealed ? (
          <Stack gap={4}>
            <Text size="xs" fw={700} tt="uppercase" c="indigo.7">
              Answer
            </Text>
            <Text>{card.backAnswer}</Text>
          </Stack>
        ) : null}
        <Text size="xs" c="dimmed">
          Next review: {card.nextReviewDate}
        </Text>
      </Stack>
    </Paper>
  );
}
