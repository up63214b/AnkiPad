"use client";

import { useState } from "react";
import type { Card, ReviewResult } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { calculateNextReview } from "@/lib/spaced-repetition";
import Flashcard from "@/components/Flashcard";
import ReviewSummary from "@/components/ReviewSummary";

interface StudyViewProps {
  initialCards: Card[];
}

// 学習画面のクライアントコンポーネント
export default function StudyView({ initialCards }: StudyViewProps) {
  const [cards, setCards] = useState<Card[]>(initialCards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(initialCards.length === 0);
  const [results, setResults] = useState({ good: 0, hard: 0, again: 0 });

  const supabase = createClient();
  const currentCard = cards[currentIndex];
  const totalCards = cards.length;

  // 回答処理
  async function handleAnswer(result: ReviewResult) {
    if (!currentCard) return;

    const { nextReviewDate, newStage } = calculateNextReview(
      currentCard.repetition_stage,
      result
    );

    // DB を更新
    await supabase
      .from("cards")
      .update({
        next_review_date: nextReviewDate,
        repetition_stage: newStage,
        total_reviews: currentCard.total_reviews + 1,
        correct_count:
          result === "good"
            ? currentCard.correct_count + 1
            : currentCard.correct_count,
      })
      .eq("id", currentCard.id);

    // 復習ログを記録
    await supabase.from("review_logs").insert({
      card_id: currentCard.id,
      user_id: currentCard.user_id,
      result,
    });

    // 結果を集計
    setResults((prev) => ({ ...prev, [result]: prev[result] + 1 }));

    // 次のカードへ
    if (currentIndex + 1 < totalCards) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsComplete(true);
    }
  }

  // カードが0枚の場合
  if (totalCards === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-5xl mb-4">🎉</p>
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
          今日の復習は完了です
        </h2>
        <p className="mt-2 text-gray-500 dark:text-gray-400">
          復習するカードがありません
        </p>
      </div>
    );
  }

  // 学習完了
  if (isComplete) {
    return (
      <ReviewSummary
        goodCount={results.good}
        hardCount={results.hard}
        againCount={results.again}
        onClose={() => window.location.reload()}
      />
    );
  }

  // 学習中
  return (
    <div className="max-w-lg mx-auto py-8">
      {/* 進捗 */}
      <div className="text-center mb-8">
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {currentIndex + 1} / {totalCards}
        </span>
        <div className="mt-2 w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / totalCards) * 100}%` }}
          />
        </div>
      </div>

      <Flashcard card={currentCard} onAnswer={handleAnswer} />
    </div>
  );
}
