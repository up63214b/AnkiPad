"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { parseCsv, exportToCsv } from "@/lib/csv";
import type { Deck } from "@/types/database";

interface SettingsViewProps {
  email: string;
  decks: Deck[];
}

export default function SettingsView({ email, decks }: SettingsViewProps) {
  const [importDeckId, setImportDeckId] = useState(decks[0]?.id ?? "");
  const [importResult, setImportResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const supabase = createClient();
  const hasDecks = decks.length > 0;

  // ログアウト
  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/auth/login";
  }

  // CSVインポート
  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!importDeckId) {
      setImportResult("先にデッキを作成してください。");
      return;
    }

    setLoading(true);
    setImportResult(null);

    const text = await file.text();
    const result = parseCsv(text);

    if (result.cards.length === 0) {
      setImportResult("インポートできるカードがありませんでした。");
      setLoading(false);
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // カードを一括挿入
    const cardsToInsert = result.cards.map((card) => ({
      user_id: user.id,
      deck_id: importDeckId,
      front: card.front,
      back: card.back,
      memo: card.memo ?? null,
    }));

    const { error } = await supabase.from("cards").insert(cardsToInsert);

    if (error) {
      setImportResult(`エラーが発生しました: ${error.message}`);
    } else {
      setImportResult(
        `${result.imported} 件インポートしました。${result.skipped > 0 ? `（${result.skipped} 件スキップ）` : ""}`
      );
    }

    setLoading(false);
    // ファイル選択をリセット
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  // CSVエクスポート
  async function handleExport() {
    setLoading(true);

    const { data: cards } = await supabase
      .from("cards")
      .select("*, deck:decks(name)")
      .order("deck_id");

    if (!cards || cards.length === 0) {
      alert("エクスポートするカードがありません。");
      setLoading(false);
      return;
    }

    const csvData = cards.map((card) => ({
      front: card.front,
      back: card.back,
      memo: card.memo,
      deckName: (card.deck as { name: string } | null)?.name ?? "",
      nextReviewDate: card.next_review_date,
      stage: card.repetition_stage,
    }));

    const csv = exportToCsv(csvData);

    // ダウンロード
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ankipad_export_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    setLoading(false);
  }

  // データ全削除
  async function handleDeleteAll() {
    if (!confirm("すべてのカードとデッキを削除しますか？\nこの操作は取り消せません。")) return;
    if (!confirm("本当に削除しますか？")) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // カード → デッキの順で削除（外部キー制約のため）
    await supabase.from("review_logs").delete().eq("user_id", user.id);
    await supabase.from("cards").delete().eq("user_id", user.id);
    await supabase.from("decks").delete().eq("user_id", user.id);

    // デフォルトデッキを再作成
    await supabase.from("decks").insert({ user_id: user.id, name: "一般" });

    alert("すべてのデータを削除しました。");
    window.location.reload();
  }

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">設定</h1>

      {/* アカウント */}
      <section className="mb-8">
        <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wide">
          アカウント
        </h2>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-200 dark:divide-gray-700">
          <div className="p-4 flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">メール</span>
            <span className="font-medium">{email}</span>
          </div>
          <div className="p-4">
            <button
              onClick={handleLogout}
              className="w-full py-2.5 rounded-xl border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              ログアウト
            </button>
          </div>
        </div>
      </section>

      {/* CSVインポート */}
      <section className="mb-8">
        <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wide">
          CSV インポート
        </h2>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-3">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            フォーマット: 表面,裏面 または 表面,裏面,メモ
          </p>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-600 dark:text-gray-400">
              インポート先デッキ
            </label>
            <select
              value={importDeckId}
              onChange={(e) => setImportDeckId(e.target.value)}
              disabled={!hasDecks}
              className="w-full py-2 px-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {decks.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          {!hasDecks && (
            <p className="text-sm text-amber-700 dark:text-amber-300">
              インポート前にデッキが必要です。通常は「一般」デッキが自動作成されます。
            </p>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleImport}
            disabled={!hasDecks}
            className="w-full text-sm"
          />
          {importResult && (
            <p className="text-sm text-green-600 dark:text-green-400">{importResult}</p>
          )}
        </div>
      </section>

      {/* CSVエクスポート */}
      <section className="mb-8">
        <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wide">
          CSV エクスポート
        </h2>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <button
            onClick={handleExport}
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            全カードをエクスポート
          </button>
        </div>
      </section>

      {/* データ削除 */}
      <section className="mb-8">
        <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wide">
          データ管理
        </h2>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <button
            onClick={handleDeleteAll}
            className="w-full py-2.5 rounded-xl bg-red-600 text-white font-medium hover:bg-red-700 transition-colors"
          >
            すべてのデータを削除
          </button>
        </div>
      </section>
    </div>
  );
}
