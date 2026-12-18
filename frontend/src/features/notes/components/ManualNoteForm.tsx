"use client";

import {
  Alert,
  Button,
  Group,
  Select,
  Stack,
  Switch,
  Textarea,
  TextInput,
} from "@mantine/core";
import { useState } from "react";
import { Icon } from "@/src/components/Icon";
import { useCreateNote, useGetTopics } from "../query/useNotes";
import { useStudyNoteDraftStore } from "../store/useStudyNoteDraftStore";

interface ManualNoteFormProps {
  onSuccess?: () => void;
}

export function ManualNoteForm({ onSuccess }: ManualNoteFormProps = {}) {
  const topicsQuery = useGetTopics();
  const createNoteMutation = useCreateNote();
  const setCreatedNote = useStudyNoteDraftStore((state) => state.setCreatedNote);

  const topics = topicsQuery.data ?? [];
  const firstTopicId = topics[0]?.id ?? "";

  const [topicId, setTopicId] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saveToDeck, setSaveToDeck] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedTopicId = topicId || firstTopicId;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle && !trimmedContent) {
      setFormError("Please enter a title or some notes.");
      return;
    }
    if (!selectedTopicId) {
      setFormError("Please select a topic.");
      return;
    }

    const question = trimmedTitle || trimmedContent.slice(0, 200);
    const questionWithBody =
      trimmedTitle && trimmedContent
        ? `${trimmedTitle}\n\n${trimmedContent}`
        : question;

    try {
      const result = await createNoteMutation.mutateAsync({
        topic_id: selectedTopicId,
        question: questionWithBody,
        save_to_deck: saveToDeck,
      });

      setCreatedNote(result);
      setTitle("");
      setContent("");
      setSaveToDeck(false);
      onSuccess?.();
    } catch (cause) {
      setFormError(
        cause instanceof Error
          ? cause.message
          : "Could not save your manual note.",
      );
    }
  };

  const isDisabled =
    createNoteMutation.isPending || topicsQuery.isPending || !selectedTopicId;

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="md">
        {formError ? (
          <Alert color="red" variant="light" role="alert">
            {formError}
          </Alert>
        ) : null}

        <TextInput
          id="manual-note-title"
          label="Note title"
          maxLength={200}
          required
          value={title}
          onChange={(event) => setTitle(event.currentTarget.value)}
          placeholder="e.g. HTTP caching headers summary"
        />

        <Textarea
          id="manual-note-content"
          label="Your notes"
          minRows={5}
          maxLength={2000}
          required
          value={content}
          onChange={(event) => setContent(event.currentTarget.value)}
          placeholder="Write your own summary, key points, or code notes..."
        />

        <Select
          id="manual-note-topic"
          label="Topic"
          data={topics.map((topic) => ({
            value: topic.id,
            label: topic.name,
          }))}
          required
          value={selectedTopicId || null}
          onChange={(value) => setTopicId(value ?? "")}
          placeholder="Select a topic"
        />

        <Group justify="space-between" align="center" wrap="wrap">
          <Switch
            id="manual-save-to-deck"
            label="Save quiz cards for review"
            checked={saveToDeck}
            onChange={(event) => setSaveToDeck(event.currentTarget.checked)}
          />
          <Button
            type="submit"
            disabled={isDisabled}
            loading={createNoteMutation.isPending}
            leftSection={<Icon name="book" size={16} />}
          >
            {createNoteMutation.isPending ? "Saving note…" : "Save manual note"}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
