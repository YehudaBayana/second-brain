import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createNote,
  getNote,
  getNotes,
  getTopics,
  deleteNote,
} from "../api/notes";
import type { Note, NoteDetail } from "../model/types";
import { NoteEntity } from "../model/NoteEntity";
import {
  dashboardKeys,
  flashcardKeys,
  noteKeys,
  topicKeys,
  reviewKeys,
} from "@/src/services/keys";
import type { RequestOptions } from "@/src/services/apiClient";

export const noteQueries = {
  topics: (options?: RequestOptions) => ({
    queryKey: topicKeys.list(),
    queryFn: () => getTopics(options),
  }),
  notes: (options?: RequestOptions) => ({
    queryKey: noteKeys.list(),
    queryFn: () => getNotes(options),
  }),
};

export function useGetTopics() {
  return useQuery(noteQueries.topics());
}

export function useGetNotes() {
  return useQuery({
    ...noteQueries.notes(),
    select: (notes: Note[]) => NoteEntity.fromRawList(notes),
  });
}

export function useGetNote(noteId: string) {
  return useQuery({
    queryKey: noteKeys.detail(noteId),
    queryFn: () => getNote(noteId),
    select: (detail: NoteDetail) => ({
      ...detail,
      note: NoteEntity.fromRaw(detail.note),
    }),
    enabled: Boolean(noteId),
  });
}

export function useCreateNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createNote,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: noteKeys.list() }),
        queryClient.invalidateQueries({ queryKey: topicKeys.list() }),
        queryClient.invalidateQueries({ queryKey: reviewKeys.dueCards() }),
        queryClient.invalidateQueries({ queryKey: flashcardKeys.allCards() }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.stats() }),
      ]);
    },
  });
}

export function useDeleteNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteNote,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: noteKeys.list() }),
        queryClient.invalidateQueries({ queryKey: topicKeys.list() }),
        queryClient.invalidateQueries({ queryKey: reviewKeys.dueCards() }),
        queryClient.invalidateQueries({ queryKey: flashcardKeys.allCards() }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.stats() }),
      ]);
    },
  });
}
