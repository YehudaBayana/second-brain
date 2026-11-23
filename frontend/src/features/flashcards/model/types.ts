export type Flashcard = {
  id: string;
  noteId: string | null;
  topicName: string;
  noteTitle: string;
  frontQuestion: string;
  backAnswer: string;
  memoryLevel: number;
  nextReviewDate: string;
};

export type CreateFlashcardInput = {
  frontQuestion: string;
  backAnswer: string;
  noteId?: string;
};

export type ReviewGrade = "forgot" | "got_it" | "too_easy";
