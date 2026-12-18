"use client";

import { SimpleGrid, Stack, Text, Title } from "@mantine/core";
import type { Flashcard } from "../model/types";
import { FlashcardCard } from "./FlashcardCard";

export function FlashcardList({
  cards,
  title = "Review cards",
  onDeleteCard,
  deletingCardId,
}: {
  cards: Flashcard[];
  title?: string;
  onDeleteCard?: (cardId: string) => void;
  deletingCardId?: string | null;
}) {
  if (cards.length === 0) {
    return (
      <Stack gap="xs">
        {title ? <Title order={3}>{title}</Title> : null}
        <Text c="dimmed">No flashcards yet.</Text>
      </Stack>
    );
  }

  return (
    <Stack gap="sm">
      {title ? <Title order={3}>{title}</Title> : null}
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        {cards.map((card) => (
          <FlashcardCard
            key={card.id}
            card={card}
            onDelete={onDeleteCard}
            isDeleting={deletingCardId === card.id}
          />
        ))}
      </SimpleGrid>
    </Stack>
  );
}
