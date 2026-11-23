import { defaultHttpClient, type HttpClient } from "@/src/services/apiClient";
import type { RequestOptions } from "@/src/services/apiClient";
import type { CreateFlashcardInput, Flashcard } from "../model/types";

export class FlashcardService {
  constructor(private readonly http: HttpClient = defaultHttpClient) {}

  getAllCards(options?: RequestOptions): Promise<Flashcard[]> {
    return this.http.get<Flashcard[]>("/api/flashcards/all", options);
  }

  createCard(input: CreateFlashcardInput): Promise<Flashcard> {
    return this.http.post<Flashcard>("/api/flashcards", input);
  }
}

export const flashcardService = new FlashcardService();
