"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Card, Deck } from "@/types/database";

interface CardsViewProps {
  initialCards: (Card & { deck: { name: string } | null })[];
  decks: Deck[];
}

export default function CardsView({ initialCards, decks }: CardsViewProps) {
  const [cards, setCards] = useState(initialCards);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [memo, setMemo] = useState("");
  const [deckId, setDeckId] = useState(decks[0]?.id ?? "");
  const [loading, setLoading] = useState(false);

  const supabase = createClient();
  const router = useRouter();
  const hasDecks = decks.length > 0;

  // 検索フィルタ
  const filtered = cards.filter(
    (c) =>
      c.front.toLowerCase().includes(search.toLowerCase()) ||
      c.back.toLowerCase().includes(search.toLowerCase())
  );

  // モーダルを開く（新規 or 編集）
  function openModal(card?: Card) {
    if (card) {
      setEditingCard(card);
      setFront(card.front);
      setBack(card.back);
      setMemo(card.memo ?? "");
      setDeckId(card.deck_id);
    } else {
      setEditingCard(null);
      setFront("");
      setBack("");
      setMemo("");
      setDeckId(decks[0]?.id ?? "");
    }
    setShowModal(true);
  }

  // カード保存
  async function handleSave() {
    if (!front.trim() || !back.trim() || !deckId) return;
    setLoading(true);

    if (editingCard) {
      // 更新
      await supabase
        .from("cards")
        .update({ front, back, memo: memo || null, deck_id: deckId })
        .eq("id", editingCard.id);
    } else {
      // 新規作成
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("cards").insert({
          user_id: user.id,
          deck_id: deckId,
          front,
          back,
          memo: memo || null,
        });
      }
    }

    setShowModal(false);
    setLoading(false);
    router.refresh();
    // ローカルのリストも更新するためリロード
    window.location.reload();
  }

  // カード削除
  async function handleDelete(id: string) {
    if (!confirm("このカードを削除しますか？")) return;
    await supabase.from("cards").delete().eq("id", id);
    setCards(cards.filter((c) => c.id !== id));
  }

  return (
    <div>
      {/* ヘッダー */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">カード</h1>
        <button
          onClick={() => openModal()}
          disabled={!hasDecks}
          className="py-2 px-4 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
        >
          + 追加
        </button>
      </div>

      {!hasDecks && (
        <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100">
          カードを追加する前にデッキが必要です。デッキ画面で「一般」デッキが作成されていない場合は、ページを再読み込みしてください。
        </div>
      )}

      {/* 検索 */}
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="カードを検索..."
        className="w-full py-2.5 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {/* カード一覧 */}
      {filtered.length === 0 ? (
        <p className="text-center py-12 text-gray-400">
          {search ? "該当するカードがありません" : "カードがまだありません"}
        </p>
      ) : (
        <div className="space-y-2">
          {filtered.map((card) => (
            <div
              key={card.id}
              className="flex items-center justify-between p-4 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:shadow-sm transition-shadow"
            >
              <div
                className="flex-1 cursor-pointer min-w-0"
                onClick={() => openModal(card)}
              >
                <p className="font-medium truncate">{card.front}</p>
                <div className="flex gap-2 mt-1 text-sm text-gray-500 dark:text-gray-400">
                  <span>{card.deck?.name ?? "一般"}</span>
                  <span>·</span>
                  <span>次回: {card.next_review_date}</span>
                </div>
              </div>
              <button
                onClick={() => handleDelete(card.id)}
                className="ml-3 p-2 text-gray-400 hover:text-red-500 transition-colors"
                aria-label="削除"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* モーダル */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold">
              {editingCard ? "カードを編集" : "カードを追加"}
            </h2>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-600 dark:text-gray-400">
                表面（問題）
              </label>
              <textarea
                value={front}
                onChange={(e) => setFront(e.target.value)}
                rows={2}
                className="w-full py-2.5 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-600 dark:text-gray-400">
                裏面（答え）
              </label>
              <textarea
                value={back}
                onChange={(e) => setBack(e.target.value)}
                rows={2}
                className="w-full py-2.5 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-600 dark:text-gray-400">
                メモ（任意）
              </label>
              <textarea
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                rows={1}
                className="w-full py-2.5 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-600 dark:text-gray-400">
                デッキ
              </label>
              <select
                value={deckId}
                onChange={(e) => setDeckId(e.target.value)}
                className="w-full py-2.5 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {decks.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400 font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                キャンセル
              </button>
              <button
                onClick={handleSave}
                disabled={loading || !front.trim() || !back.trim() || !deckId}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {loading ? "保存中..." : "保存"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
