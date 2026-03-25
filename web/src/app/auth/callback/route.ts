import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// OAuth コールバック処理（Google ログイン後のリダイレクト先）
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // ログイン成功 → デフォルトデッキの作成を試みる
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // 「一般」デッキが存在しなければ作成
        const { data: existingDecks } = await supabase
          .from("decks")
          .select("id")
          .eq("user_id", user.id)
          .limit(1);

        if (!existingDecks || existingDecks.length === 0) {
          await supabase.from("decks").insert({
            user_id: user.id,
            name: "一般",
          });
        }
      }

      return NextResponse.redirect(origin);
    }
  }

  // エラー時はログインページへ
  return NextResponse.redirect(`${origin}/auth/login`);
}
