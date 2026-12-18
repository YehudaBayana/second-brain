"use client";

import { ActionIcon, Badge, Group, Paper, Stack, Text, Tooltip } from "@mantine/core";
import { Icon } from "@/src/components/Icon";
import type { Flashcard } from "../model/types";

interface FlashcardCardProps {
  card: Flashcard;
  revealed?: boolean;
  interactive?: boolean;
  onToggle?: () => void;
  onDelete?: (cardId: string) => void;
  isDeleting?: boolean;
}

export function FlashcardCard({
  card,
  revealed = true,
  interactive = false,
  onToggle,
  onDelete,
  isDeleting = false,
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
          <Group gap="xs" align="center">
            {interactive ? (
              <Text size="xs" c="dimmed">
                Click to {revealed ? "hide" : "reveal"}
              </Text>
            ) : null}
            {onDelete ? (
              <Tooltip label="Delete flashcard">
                <ActionIcon
                  type="button"
                  variant="subtle"
                  color="red"
                  aria-label="Delete flashcard"
                  loading={isDeleting}
                  onClick={(event) => {
                    event.stopPropagation();
                    onDelete(card.id);
                  }}
                >
                  <Icon name="trash" size={16} />
                </ActionIcon>
              </Tooltip>
            ) : null}
          </Group>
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
