"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Deck } from "@/types/database";

interface DeckWithCount extends Deck {
  cards: { count: number }[];
}

interface DecksViewProps {
  initialDecks: DeckWithCount[];
}

export default function DecksView({ initialDecks }: DecksViewProps) {
  const [decks, setDecks] = useState(initialDecks);
  const [showModal, setShowModal] = useState(false);
  const [editingDeck, setEditingDeck] = useState<Deck | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const supabase = createClient();
  const router = useRouter();

  function openModal(deck?: Deck) {
    if (deck) {
      setEditingDeck(deck);
      setName(deck.name);
    } else {
      setEditingDeck(null);
      setName("");
    }
    setShowModal(true);
  }

  async function handleSave() {
    if (!name.trim()) return;
    setLoading(true);

    if (editingDeck) {
      await supabase
        .from("decks")
        .update({ name })
        .eq("id", editingDeck.id);
    } else {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("decks").insert({ user_id: user.id, name });
      }
    }

    setShowModal(false);
    setLoading(false);
    window.location.reload();
  }

  async function handleDelete(deck: DeckWithCount) {
    // デフォルトデッキ「一般」は削除不可
    if (deck.name === "一般") {
      alert("デフォルトデッキ「一般」は削除できません。");
      return;
    }
    if (!confirm(`デッキ「${deck.name}」を削除しますか？\n含まれるカードもすべて削除されます。`)) return;

    await supabase.from("decks").delete().eq("id", deck.id);
    setDecks(decks.filter((d) => d.id !== deck.id));
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">デッキ</h1>
        <button
          onClick={() => openModal()}
          className="py-2 px-4 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
        >
          + 追加
        </button>
      </div>

      {decks.length === 0 ? (
        <p className="text-center py-12 text-gray-400">デッキがありません</p>
      ) : (
        <div className="space-y-2">
          {decks.map((deck) => {
            const cardCount = deck.cards?.[0]?.count ?? 0;
            return (
              <div
                key={deck.id}
                className="flex items-center justify-between p-4 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
              >
                <div
                  className="flex-1 cursor-pointer"
                  onClick={() => openModal(deck)}
                >
                  <p className="font-medium">{deck.name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {cardCount} 枚
                  </p>
                </div>
                {deck.name !== "一般" && (
                  <button
                    onClick={() => handleDelete(deck)}
                    className="ml-3 p-2 text-gray-400 hover:text-red-500 transition-colors"
                    aria-label="削除"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* モーダル */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold">
              {editingDeck ? "デッキを編集" : "デッキを追加"}
            </h2>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="デッキ名"
              className="w-full py-2.5 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400 font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                キャンセル
              </button>
              <button
                onClick={handleSave}
                disabled={loading || !name.trim()}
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
