"use client";

import {
  Alert,
  Anchor,
  Badge,
  Button,
  Group,
  Modal,
  Stack,
  Tabs,
  Text,
} from "@mantine/core";
import Link from "next/link";
import { useState } from "react";
import { useStudyNoteForm } from "@/src/features/notes/hooks/useStudyNoteForm";
import { useStudyNoteDraftStore } from "@/src/features/notes/store/useStudyNoteDraftStore";
import type { Note } from "@/src/features/notes/model/types";
import { CreatedNotePanel } from "@/src/features/notes/components/CreatedNotePanel";
import { Icon } from "@/src/components/Icon";
import { NoteChat } from "./NoteChat";
import { StudyNoteForm } from "@/src/features/notes/components/StudyNoteForm";
import { ManualNoteForm } from "@/src/features/notes/components/ManualNoteForm";

function StudyAssistantModalBody() {
  const { createdNote, dismissCreatedNote } = useStudyNoteForm();
  const [activeTab, setActiveTab] = useState<string | null>("ai");
  const [noteOverride, setNoteOverride] = useState<{
    id: string;
    note: Note;
  } | null>(null);
  const currentNote =
    createdNote && noteOverride?.id === createdNote.note.id
      ? noteOverride.note
      : (createdNote?.note ?? null);

  return (
    <>
      {createdNote ? (
        <Group justify="flex-end" mb="md">
          <Button
            variant="default"
            size="xs"
            onClick={dismissCreatedNote}
            leftSection={<Icon name="plus" size={14} />}
          >
            New note
          </Button>
        </Group>
      ) : null}

      <Stack gap="md">
        {createdNote && currentNote ? (
          <>
            <CreatedNotePanel
              createdNote={{ ...createdNote, note: currentNote }}
            />
            <Anchor
              component={Link}
              href={`/notes/${encodeURIComponent(currentNote.id)}`}
            >
              Open full note
              <Icon name="arrow" size={14} />
            </Anchor>
            <Stack gap="sm">
              <Text>
                Ask a follow-up about “{currentNote.title}”
              </Text>
              <NoteChat
                key={currentNote.id}
                note={currentNote}
                onNoteUpdate={(note) =>
                  setNoteOverride({ id: currentNote.id, note })
                }
              />
            </Stack>
          </>
        ) : (
          <Tabs value={activeTab} onChange={setActiveTab}>
            <Tabs.List mb="md">
              <Tabs.Tab
                value="ai"
                leftSection={<Icon name="sparkle" size={14} />}
              >
                AI mode
              </Tabs.Tab>
              <Tabs.Tab
                value="manual"
                leftSection={<Icon name="book" size={14} />}
              >
                Manual
              </Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="ai">
              <Stack gap="md">
                <Alert
                  variant="light"
                  color="indigo"
                  icon={<Icon name="sparkle" size={16} />}
                  title="AI-assisted note creation"
                >
                  <Stack gap={4}>
                    <Group gap="xs">
                      <Badge size="xs" variant="filled" color="indigo">
                        AI mode
                      </Badge>
                      <Text size="sm">
                        AI writes a structured study note with key takeaways
                        and examples from your question.
                      </Text>
                    </Group>
                    <Text size="sm" c="dimmed">
                      If you turn on “Generate quiz cards for review”, AI will
                      also create flashcards for your note automatically.
                    </Text>
                  </Stack>
                </Alert>
                <StudyNoteForm />
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value="manual">
              <Stack gap="md">
                <Text size="sm" c="dimmed">
                  Write your own note directly without AI generation.
                </Text>
                <ManualNoteForm />
              </Stack>
            </Tabs.Panel>
          </Tabs>
        )}
      </Stack>
    </>
  );
}

export function StudyAssistantPanel({
  id,
  opened,
  onClose,
}: {
  id: string;
  opened: boolean;
  onClose: () => void;
}) {
  const createdNote = useStudyNoteDraftStore((state) => state.createdNote);

  return (
    <Modal
      id={id}
      opened={opened}
      onClose={onClose}
      size="lg"
      centered
      title={createdNote ? "Continue learning" : "Save something new"}
    >
      {opened ? <StudyAssistantModalBody /> : null}
    </Modal>
  );
}
