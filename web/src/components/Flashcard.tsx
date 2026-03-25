"use client";

import { useState } from "react";
import type { Card } from "@/types/database";

interface FlashcardProps {
  card: Card;
  onAnswer: (result: "again" | "hard" | "good") => void;
}

// フラッシュカードコンポーネント（タップで表裏を切り替え）
export default function Flashcard({ card, onAnswer }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-lg mx-auto">
      {/* カード本体 */}
      <div
        className="relative w-full aspect-[3/2] cursor-pointer"
        style={{ perspective: "1000px" }}
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div
          className="relative w-full h-full transition-transform duration-500"
          style={{
            transformStyle: "preserve-3d",
            transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* 表面 */}
          <div
            className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 p-8"
            style={{ backfaceVisibility: "hidden" }}
          >
            <p className="text-2xl font-medium text-center text-gray-900 dark:text-gray-100 break-words">
              {card.front}
            </p>
          </div>

          {/* 裏面 */}
          <div
            className="absolute inset-0 flex items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-900/30 shadow-lg border border-blue-200 dark:border-blue-800 p-8"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <div className="text-center">
              <p className="text-2xl font-medium text-gray-900 dark:text-gray-100 break-words">
                {card.back}
              </p>
              {card.memo && (
                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                  {card.memo}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* タップのヒント or 回答ボタン */}
      {!isFlipped ? (
        <p className="text-sm text-gray-400">タップしてめくる</p>
      ) : (
        <div className="flex gap-3 w-full">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsFlipped(false);
              onAnswer("again");
            }}
            className="flex-1 py-3 px-4 rounded-xl bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 font-medium hover:bg-red-200 dark:hover:bg-red-900/60 transition-colors"
          >
            忘れた
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsFlipped(false);
              onAnswer("hard");
            }}
            className="flex-1 py-3 px-4 rounded-xl bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 font-medium hover:bg-yellow-200 dark:hover:bg-yellow-900/60 transition-colors"
          >
            あいまい
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsFlipped(false);
              onAnswer("good");
            }}
            className="flex-1 py-3 px-4 rounded-xl bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 font-medium hover:bg-green-200 dark:hover:bg-green-900/60 transition-colors"
          >
            覚えた
          </button>
        </div>
      )}
    </div>
  );
}
