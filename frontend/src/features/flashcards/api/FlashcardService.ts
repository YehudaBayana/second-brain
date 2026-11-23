import { defaultHttpClient, type HttpClient } from "@/src/services/apiClient";
import type { RequestOptions } from "@/src/services/apiClient";
import type { Flashcard } from "../model/types";

export class FlashcardService {
  constructor(private readonly http: HttpClient = defaultHttpClient) {}

  getAllCards(options?: RequestOptions): Promise<Flashcard[]> {
    return this.http.get<Flashcard[]>("/api/flashcards/all", options);
  }
}

export const flashcardService = new FlashcardService();
