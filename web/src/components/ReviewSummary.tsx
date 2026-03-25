"use client";

interface ReviewSummaryProps {
  goodCount: number;
  hardCount: number;
  againCount: number;
  onClose: () => void;
}

// 学習完了時のサマリー表示
export default function ReviewSummary({
  goodCount,
  hardCount,
  againCount,
  onClose,
}: ReviewSummaryProps) {
  const total = goodCount + hardCount + againCount;

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-sm mx-auto py-12">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
        今日の復習完了！
      </h2>

      <div className="w-full space-y-3">
        <div className="flex justify-between items-center p-4 rounded-xl bg-green-50 dark:bg-green-900/20">
          <span className="text-green-700 dark:text-green-300 font-medium">
            覚えた
          </span>
          <span className="text-2xl font-bold text-green-700 dark:text-green-300">
            {goodCount}
          </span>
        </div>

        <div className="flex justify-between items-center p-4 rounded-xl bg-yellow-50 dark:bg-yellow-900/20">
          <span className="text-yellow-700 dark:text-yellow-300 font-medium">
            あいまい
          </span>
          <span className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">
            {hardCount}
          </span>
        </div>

        <div className="flex justify-between items-center p-4 rounded-xl bg-red-50 dark:bg-red-900/20">
          <span className="text-red-700 dark:text-red-300 font-medium">
            忘れた
          </span>
          <span className="text-2xl font-bold text-red-700 dark:text-red-300">
            {againCount}
          </span>
        </div>

        <div className="flex justify-between items-center p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
          <span className="text-gray-600 dark:text-gray-400 font-medium">
            合計
          </span>
          <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {total}
          </span>
        </div>
      </div>

      <button
        onClick={onClose}
        className="w-full py-3 px-4 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
      >
        閉じる
      </button>
    </div>
  );
}
