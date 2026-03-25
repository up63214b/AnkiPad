# AnkiPad — CLAUDE.md

## Memory Files（セッション記憶システム）

**セッション開始時に以下の順番で読むこと：**

1. `../CLAUDE.md` — ワークスペース共通ルール
2. `../lessons.md` — 全プロジェクト共通の教訓ログ
3. この `CLAUDE.md` — プロジェクト固有のルール
4. `progress.txt` — プロジェクトの進捗メモリ
5. `lessons.md` — プロジェクト固有の教訓ログ

---

## プロジェクト概要

忘却曲線ベースの暗記アプリ。iOS + Web で同じデータを使って学習可能。

## 技術スタック

- **Web**: Next.js 15 (App Router) + TypeScript + Tailwind CSS v4
- **iOS**: SwiftUI + Supabase Swift SDK（Phase 2）
- **バックエンド**: Supabase (PostgreSQL + Auth + RLS)
- **ホスティング**: Vercel
- **認証**: Google ログイン / メール+パスワード / Sign in with Apple（公開時）

## プロジェクト構成

```
AnkiPad/
├── requirements.md    ← 要件定義書
├── supabase/          ← DB マイグレーション
│   └── migrations/
├── web/               ← Next.js アプリ
└── ios/               ← SwiftUI アプリ（Phase 2）
```

## 開発ルール

- Supabase のテーブル変更は必ずマイグレーションファイルで管理する
- RLS ポリシーを必ず設定する（ユーザーは自分のデータのみアクセス可能）
- 環境変数（Supabase URL, anon key）は `.env.local` に置き、git にコミットしない
