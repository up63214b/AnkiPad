import type { ReviewResult } from "@/types/database";

// 忘却曲線に基づく復習間隔（日数）
const STAGE_INTERVALS: Record<number, number> = {
  0: 1,   // 初回: 1日後
  1: 3,   // 2回目: 3日後
  2: 7,   // 3回目: 7日後
  3: 14,  // 4回目: 14日後
  4: 30,  // 5回目: 30日後
  5: 60,  // 6回目: 60日後
  6: 120, // 7回目以降: 120日後
};

// ステージに応じた復習間隔（日数）を返す
function getInterval(stage: number): number {
  if (stage >= 6) return STAGE_INTERVALS[6];
  return STAGE_INTERVALS[stage] ?? 1;
}

// 日付に日数を加算する（YYYY-MM-DD 形式の文字列を返す）
function addDays(date: Date, days: number): string {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result.toISOString().split("T")[0];
}

// 回答結果に基づいて次回復習日とステージを計算する
export function calculateNextReview(
  currentStage: number,
  result: ReviewResult
): { nextReviewDate: string; newStage: number } {
  const today = new Date();

  switch (result) {
    case "good":
      // 覚えた: ステージを1つ進めて、対応する間隔で次回復習日を設定
      const newStage = Math.min(currentStage + 1, 6);
      return {
        nextReviewDate: addDays(today, getInterval(newStage)),
        newStage,
      };
    case "hard":
      // あいまい: ステージ維持、翌日に再出題
      return {
        nextReviewDate: addDays(today, 1),
        newStage: currentStage,
      };
    case "again":
      // 忘れた: ステージ0にリセット、翌日に再出題
      return {
        nextReviewDate: addDays(today, 1),
        newStage: 0,
      };
  }
}
