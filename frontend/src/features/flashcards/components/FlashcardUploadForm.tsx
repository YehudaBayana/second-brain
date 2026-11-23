"use client";

import { useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Container,
  Group,
  Paper,
  Select,
  Stack,
  Stepper,
  Tabs,
  Text,
  Textarea,
} from "@mantine/core";
import { useGetNotes } from "@/src/features/notes/query/useNotes";
import { useCreateFlashcard } from "../query/useFlashcards";

interface FlashcardData {
  frontText: string;
  backText: string;
}

export function FlashcardUploadForm() {
  const [activeStep, setActiveStep] = useState(0);
  const [activeTab, setActiveTab] = useState<string | null>("front");
  const [isFlipped, setIsFlipped] = useState(false);
  const [noteId, setNoteId] = useState<string | null>(null);
  const [cardData, setCardData] = useState<FlashcardData>({
    frontText: "",
    backText: "",
  });
  const notesQuery = useGetNotes();
  const createFlashcard = useCreateFlashcard();
  const isFormValid =
    cardData.frontText.trim() !== "" && cardData.backText.trim() !== "";
  const noteOptions =
    notesQuery.data?.map((note) => ({
      value: note.id,
      label: `${note.displayTitle} — ${note.topicName}`,
    })) ?? [];

  const handleSubmit = () => {
    createFlashcard.mutate(
      {
        frontQuestion: cardData.frontText.trim(),
        backAnswer: cardData.backText.trim(),
        ...(noteId ? { noteId } : {}),
      },
      {
        onSuccess: () => {
          setCardData({ frontText: "", backText: "" });
          setNoteId(null);
          setIsFlipped(false);
          setActiveStep(0);
          setActiveTab("front");
        },
      },
    );
  };

  return (
    <Container size="sm" px={0}>
      <Stack gap="md">
        {createFlashcard.isSuccess ? (
          <Alert color="green" variant="light" title="Flashcard created">
            Your card is ready to review.
          </Alert>
        ) : null}
        {createFlashcard.isError ? (
          <Alert color="red" variant="light" title="Could not create flashcard">
            {createFlashcard.error.message}
          </Alert>
        ) : null}
        {notesQuery.isError ? (
          <Alert color="red" variant="light" title="Could not load notes">
            {notesQuery.error.message} You can still create a standalone flashcard.
          </Alert>
        ) : null}
        <Stepper
          active={activeStep}
          onStepClick={setActiveStep}
          allowNextStepsSelect={isFormValid}
        >
          <Stepper.Step label="Step 1" description="Create flashcard">
            <Paper withBorder shadow="sm" p="lg" mt="md" radius="md">
              <Stack gap="md">
                <Select
                  label="Attach to a note (optional)"
                  placeholder="Create a standalone flashcard"
                  data={noteOptions}
                  value={noteId}
                  onChange={setNoteId}
                  searchable
                  clearable
                  disabled={notesQuery.isPending || notesQuery.isError}
                />
                <Tabs value={activeTab} onChange={setActiveTab}>
                  <Tabs.List grow mb="md">
                    <Tabs.Tab value="front">Front Side</Tabs.Tab>
                    <Tabs.Tab value="back">Back Side</Tabs.Tab>
                  </Tabs.List>
                  <Tabs.Panel value="front">
                    <Textarea
                      label="Front Text (Question or Term)"
                      placeholder="Write what goes on the front..."
                      minRows={4}
                      value={cardData.frontText}
                      onChange={(event) => {
                        const frontText = event.currentTarget.value;
                        setCardData((previous) => ({
                          ...previous,
                          frontText,
                        }));
                      }}
                    />
                  </Tabs.Panel>
                  <Tabs.Panel value="back">
                    <Textarea
                      label="Back Text (Answer or Definition)"
                      placeholder="Write what goes on the back..."
                      minRows={4}
                      value={cardData.backText}
                      onChange={(event) => {
                        const backText = event.currentTarget.value;
                        setCardData((previous) => ({
                          ...previous,
                          backText,
                        }));
                      }}
                    />
                  </Tabs.Panel>
                </Tabs>
              </Stack>
              <Group justify="flex-end" mt="xl">
                <Button
                  onClick={() => {
                    setIsFlipped(false);
                    setActiveStep(1);
                  }}
                  disabled={!isFormValid}
                >
                  Next: Preview Card
                </Button>
              </Group>
            </Paper>
          </Stepper.Step>
          <Stepper.Step label="Step 2" description="Preview & upload">
            <Stack mt="md" gap="md">
              <Paper
                withBorder
                shadow="md"
                p="xl"
                radius="md"
                onClick={() => setIsFlipped((flipped) => !flipped)}
                style={{ minHeight: 280, cursor: "pointer" }}
              >
                <Group justify="space-between">
                  <Badge color={isFlipped ? "green" : "blue"} variant="light">
                    {isFlipped ? "Back Side" : "Front Side"}
                  </Badge>
                  <Text size="xs" c="dimmed">
                    Click card to flip
                  </Text>
                </Group>
                <Stack align="center" justify="center" my="xl" gap="md">
                  {!isFlipped ? (
                    <Text size="lg" fw={500} ta="center">
                      {cardData.frontText || "No front text provided"}
                    </Text>
                  ) : (
                    <Text size="lg" fw={500} ta="center">
                      {cardData.backText || "No back text provided"}
                    </Text>
                  )}
                </Stack>
              </Paper>
              <Group justify="space-between">
                <Button variant="default" onClick={() => setActiveStep(0)}>
                  Back to Edit
                </Button>
                <Group>
                  <Button
                    variant="light"
                    onClick={() => setIsFlipped((flipped) => !flipped)}
                  >
                    Flip Card
                  </Button>
                  <Button
                    color="green"
                    onClick={handleSubmit}
                    loading={createFlashcard.isPending}
                    disabled={!isFormValid}
                  >
                    Create Flashcard
                  </Button>
                </Group>
              </Group>
            </Stack>
          </Stepper.Step>
        </Stepper>
      </Stack>
    </Container>
  );
}
