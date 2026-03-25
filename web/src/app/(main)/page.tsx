import { createClient } from "@/lib/supabase/server";
import StudyView from "./StudyView";

// ホーム画面（学習）: 復習すべきカードをサーバー側で取得して表示
export default async function HomePage() {
  const supabase = await createClient();
  const today = new Date().toISOString().split("T")[0];

  // 今日が復習日のカードを取得
  const { data: cards, error } = await supabase
    .from("cards")
    .select("*")
    .lte("next_review_date", today)
    .order("next_review_date", { ascending: true });

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">カードの取得に失敗しました。</p>
      </div>
    );
  }

  return <StudyView initialCards={cards ?? []} />;
}
