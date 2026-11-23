import { SpacedRepetitionScheduler } from "./SpacedRepetitionScheduler";
import type { Flashcard, ReviewGrade } from "./types";

export class FlashcardEntity implements Flashcard {
  readonly id: string;
  readonly noteId: string | null;
  readonly topicName: string;
  readonly noteTitle: string;
  readonly frontQuestion: string;
  readonly backAnswer: string;
  readonly memoryLevel: number;
  readonly nextReviewDate: string;

  constructor(data: Flashcard) {
    this.id = data.id;
    this.noteId = data.noteId;
    this.topicName = data.topicName;
    this.noteTitle = data.noteTitle;
    this.frontQuestion = data.frontQuestion;
    this.backAnswer = data.backAnswer;
    this.memoryLevel =
      typeof data.memoryLevel === "number" ? data.memoryLevel : 1;
    this.nextReviewDate = data.nextReviewDate;
  }

  get isDue(): boolean {
    if (!this.nextReviewDate) return true;
    return new Date(this.nextReviewDate).getTime() <= Date.now();
  }

  public getNextIntervalDays(grade: ReviewGrade): number {
    return SpacedRepetitionScheduler.calculateNextInterval(
      this.memoryLevel,
      grade,
    );
  }

  public getIntervalDescription(grade: ReviewGrade): string {
    return SpacedRepetitionScheduler.getIntervalDescription(
      this.memoryLevel,
      grade,
    );
  }

  public static fromRaw(data: Flashcard): FlashcardEntity {
    return new FlashcardEntity(data);
  }

  public static fromRawList(list: Flashcard[] = []): FlashcardEntity[] {
    return list.map((item) => FlashcardEntity.fromRaw(item));
  }
}
