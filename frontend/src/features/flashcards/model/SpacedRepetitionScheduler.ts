import type { ReviewGrade } from "./types";

export class SpacedRepetitionScheduler {
  public static calculateNextInterval(
    memoryLevel: number,
    grade: ReviewGrade,
  ): number {
    if (grade === "forgot") return 1;
    if (grade === "too_easy") return Math.max(7, memoryLevel * 7);
    return Math.max(2, memoryLevel * 2);
  }

  public static getIntervalDescription(
    memoryLevel: number,
    grade: ReviewGrade,
  ): string {
    const days = this.calculateNextInterval(memoryLevel, grade);
    return `Again in ${days} ${days === 1 ? "day" : "days"}`;
  }
}
