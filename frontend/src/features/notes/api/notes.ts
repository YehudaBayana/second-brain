import { notesService } from "./NotesService";
import type { CreateNoteInput } from "../model/types";
import type { RequestOptions } from "@/src/services/apiClient";

export const getTopics = (options?: RequestOptions) =>
  notesService.getTopics(options);
export const getNotes = (options?: RequestOptions) =>
  notesService.getNotes(options);
export const getNote = (noteId: string) => notesService.getNote(noteId);
export const deleteNote = (noteId: string) => notesService.deleteNote(noteId);
export const createNote = (input: CreateNoteInput) =>
  notesService.createNote(input);

export { notesService };
