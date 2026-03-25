import { createClient } from "@/lib/supabase/server";
import CardsView from "./CardsView";

// カード一覧画面（サーバーコンポーネント）
export default async function CardsPage() {
  const supabase = await createClient();

  // カードをデッキ情報と一緒に取得
  const { data: cards } = await supabase
    .from("cards")
    .select("*, deck:decks(name)")
    .order("created_at", { ascending: false });

  // デッキ一覧を取得（カード追加時の選択肢用）
  const { data: decks } = await supabase
    .from("decks")
    .select("*")
    .order("name");

  return <CardsView initialCards={cards ?? []} decks={decks ?? []} />;
}
