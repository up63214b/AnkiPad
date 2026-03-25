import { createClient } from "@/lib/supabase/server";
import DecksView from "./DecksView";

export default async function DecksPage() {
  const supabase = await createClient();

  // デッキ一覧 + 各デッキのカード数を取得
  const { data: decks } = await supabase
    .from("decks")
    .select("*, cards(count)")
    .order("created_at");

  return <DecksView initialDecks={decks ?? []} />;
}
