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
