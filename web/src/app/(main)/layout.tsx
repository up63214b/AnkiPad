import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Sidebar from "@/components/Sidebar";

// ログイン済みユーザー用のレイアウト（サイドバー付き）
export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // 未ログインならログインページへ
  if (!user) {
    redirect("/auth/login");
  }

  // マイグレーション未適用環境でも最初のデッキを必ず用意する
  const { data: decks } = await supabase.from("decks").select("id").limit(1);

  if (!decks || decks.length === 0) {
    await supabase.from("decks").insert({ user_id: user.id, name: "一般" });
  }

  return (
    <div className="min-h-screen">
      <Sidebar />
      {/* サイドバーの幅分だけオフセット */}
      <main className="md:ml-64 p-6 pt-16 md:pt-6">
        {children}
      </main>
    </div>
  );
}
