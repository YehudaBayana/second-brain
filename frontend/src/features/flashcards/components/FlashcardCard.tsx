"use client";

import { useMemo } from "react";
import { Badge, Group, Paper, Stack, Text } from "@mantine/core";
import {
  ContextMenuWrapper,
  type ContextMenuItem,
} from "@/src/components/contextMenu/ContextMenuWrapper";
import { Icon } from "@/src/components/Icon";
import { openConfirmDialog } from "@/src/utils/ConfirmAction";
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
  const contextMenuItems = useMemo<ContextMenuItem[]>(() => {
    if (!onDelete) {
      return [];
    }

    return [
      {
        label: isDeleting ? "Deleting..." : "Delete flashcard",
        icon: <Icon name="trash" size={16} />,
        color: "red",
        disabled: isDeleting,
        onClick: () => {
          openConfirmDialog({
            title: "Delete flashcard",
            message:
              "Are you sure you want to delete this flashcard? This action cannot be undone.",
            confirmLabel: "Delete",
            confirmColor: "red",
            onConfirm: () => {
              onDelete(card.id);
            },
          });
        },
      },
    ];
  }, [card.id, isDeleting, onDelete]);

  const cardContent = (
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

  if (contextMenuItems.length === 0) {
    return cardContent;
  }

  return (
    <ContextMenuWrapper items={contextMenuItems}>
      {cardContent}
    </ContextMenuWrapper>
  );
}
