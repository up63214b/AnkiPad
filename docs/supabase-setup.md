# Supabase セットアップ手順書（AnkiPad 用）

このドキュメントでは、AnkiPad アプリのバックエンドとして使う **Supabase** の初期設定を、ステップごとに説明します。

---

## 目次

1. [Supabase アカウント作成](#1-supabase-アカウント作成)
2. [新しいプロジェクトの作成](#2-新しいプロジェクトの作成)
3. [Project URL と anon key の確認](#3-project-url-と-anon-key-の確認)
4. [Google OAuth の設定](#4-google-oauth-の設定)
5. [メール＋パスワード認証の確認](#5-メールパスワード認証の確認)
6. [.env.local ファイルの作成](#6-envlocal-ファイルの作成)

---

## 1. Supabase アカウント作成

1. ブラウザで [https://supabase.com](https://supabase.com) にアクセスする
2. 画面右上の **「Start your project」** ボタンをクリックする
3. **「Sign Up with GitHub」** をクリックして、GitHub アカウントでサインアップする
   - GitHub アカウントを持っていない場合は、先に [https://github.com](https://github.com) でアカウントを作成してください
4. GitHub の認可画面が表示されたら **「Authorize supabase」** をクリックする
5. ダッシュボード画面が表示されれば、アカウント作成は完了です

> **補足:** GitHub 以外にもメールアドレスでのサインアップも可能ですが、GitHub 連携が最も簡単です。

---

## 2. 新しいプロジェクトの作成

1. Supabase ダッシュボード（[https://app.supabase.com](https://app.supabase.com)）を開く
2. **「New Project」** ボタンをクリックする
3. Organization（組織）の選択画面が出たら、自分のアカウント名を選択する
   - 初めての場合は Organization の作成を求められるので、適当な名前（例: `my-org`）を入力して作成する
4. 以下の項目を入力する：

   | 項目 | 入力する値 |
   |------|-----------|
   | **Project name** | `AnkiPad`（プロジェクト名。好きな名前でOK） |
   | **Database Password** | 強力なパスワードを設定する。**「Generate a password」** ボタンを押すと自動生成できます。**このパスワードは必ずメモしておいてください！** |
   | **Region** | **Northeast Asia (Tokyo)** を選択（日本から使う場合、最も速い） |
   | **Pricing Plan** | Free（無料プラン）を選択 |

5. **「Create new project」** ボタンをクリックする
6. プロジェクトの作成が始まります（1〜2分かかります）。画面に「Setting up your project...」と表示されるので、完了するまで待ちましょう

> **注意:** Database Password は後から確認できません。安全な場所（パスワードマネージャーなど）に保存しておきましょう。

---

## 3. Project URL と anon key の確認

アプリから Supabase に接続するために、**Project URL** と **anon key** の2つが必要です。

1. Supabase ダッシュボードで作成したプロジェクト（AnkiPad）を開く
2. 画面左のサイドバーから、一番下にある歯車アイコンの **「Project Settings」** をクリックする
3. 左メニューの **「Data API」**（「API」と表示される場合もあります）をクリックする
4. 以下の2つの値が表示されるので、コピーしてメモしておく：

   - **Project URL**
     - 「URL」セクションに表示されている `https://xxxxxxxx.supabase.co` という形式のURL
     - 右にあるコピーアイコンをクリックするとコピーできます

   - **anon key（公開キー）**
     - 「Project API keys」セクションの **`anon` `public`** と書かれた行のキー
     - 長い文字列（`eyJhbGci...` で始まる）です
     - 右にあるコピーアイコンをクリックするとコピーできます

> **補足:** `anon key` はブラウザ側（フロントエンド）で使うキーです。`service_role key` は**絶対に公開しないでください**。サーバー側でのみ使う秘密のキーです。

---

## 4. Google OAuth の設定

Google アカウントでログインできるようにするための設定です。少し手順が多いですが、一つずつ進めていきましょう。

### 4-1. Supabase 側の Redirect URL を確認する

まず、Google Cloud Console に設定する Redirect URL を先に確認します。

1. Supabase ダッシュボードで AnkiPad プロジェクトを開く
2. 画面左のサイドバーから **「Authentication」** をクリックする
3. 左メニューの **「Providers」** をクリックする
4. プロバイダー一覧から **「Google」** を探してクリックして展開する
5. **「Callback URL (for OAuth)」** に表示されている URL をコピーしてメモしておく
   - 例: `https://xxxxxxxx.supabase.co/auth/v1/callback`

### 4-2. Google Cloud Console でプロジェクトを作成する

1. ブラウザで [Google Cloud Console](https://console.cloud.google.com/) にアクセスする
2. Google アカウントでログインする
3. 画面上部のプロジェクト選択ドロップダウン（「プロジェクトの選択」と表示されている部分）をクリックする
4. 右上の **「新しいプロジェクト」** をクリックする
5. 以下を入力する：

   | 項目 | 入力する値 |
   |------|-----------|
   | **プロジェクト名** | `AnkiPad`（好きな名前でOK） |
   | **場所** | 「組織なし」のままでOK |

6. **「作成」** をクリックする
7. 作成が完了したら、画面上部のプロジェクト選択から **AnkiPad** を選択して切り替える

### 4-3. OAuth 同意画面を設定する

1. 左のナビゲーションメニュー（三本線のアイコン）をクリックする
2. **「APIとサービス」→「OAuth 同意画面」** を選択する
3. **「開始」** または **「同意画面を構成」** ボタンをクリックする
4. 以下の項目を入力する：

   | 項目 | 入力する値 |
   |------|-----------|
   | **アプリ名** | `AnkiPad` |
   | **ユーザーサポートメール** | 自分のメールアドレスを選択 |
   | **対象** | 「外部」を選択（一般ユーザーが使えるようにする） |
   | **連絡先メールアドレス** | 自分のメールアドレスを入力 |

5. **「作成」** または **「保存して次へ」** をクリックする

> **補足:** スコープ（権限）の設定画面が出たら、特に追加せずそのまま **「保存して次へ」** でOKです。テストユーザーの画面も、開発中はそのまま進めて大丈夫です。

### 4-4. OAuth 2.0 クライアント ID を作成する

1. 左メニューの **「APIとサービス」→「認証情報」** をクリックする
2. 画面上部の **「＋ 認証情報を作成」** をクリックする
3. ドロップダウンから **「OAuth クライアント ID」** を選択する
4. 以下を入力する：

   | 項目 | 入力する値 |
   |------|-----------|
   | **アプリケーションの種類** | 「ウェブ アプリケーション」を選択 |
   | **名前** | `AnkiPad Web`（好きな名前でOK） |
   | **承認済みの JavaScript 生成元** | （今は空欄でOK。本番デプロイ時に追加します） |
   | **承認済みのリダイレクト URI** | **手順 4-1 でコピーした Supabase の Callback URL を貼り付ける** |

5. **「作成」** をクリックする
6. ダイアログに **クライアント ID** と **クライアント シークレット** が表示される
   - 両方とも**必ずコピーしてメモしておいてください！**
   - 「JSONをダウンロード」をクリックしてファイルとして保存しておくと安心です

> **注意:** クライアントシークレットは秘密の情報です。Git にコミットしたり、人に共有したりしないでください。

### 4-5. Supabase に Google の認証情報を設定する

1. Supabase ダッシュボードに戻る
2. **「Authentication」→「Providers」→「Google」** を開く
3. **「Google enabled」** のトグルスイッチを **ON** にする
4. 以下を入力する：

   | 項目 | 入力する値 |
   |------|-----------|
   | **Client ID** | 手順 4-4 でコピーした「クライアント ID」 |
   | **Client Secret** | 手順 4-4 でコピーした「クライアント シークレット」 |

5. **「Save」** をクリックする

これで Google ログインの設定は完了です。

---

## 5. メール＋パスワード認証の確認

メール＋パスワードでのログインは、Supabase ではデフォルトで有効になっています。念のため確認しておきましょう。

1. Supabase ダッシュボードで AnkiPad プロジェクトを開く
2. 画面左のサイドバーから **「Authentication」** をクリックする
3. 左メニューの **「Providers」** をクリックする
4. **「Email」** をクリックして展開する
5. **「Enable Email provider」** のトグルが **ON（緑色）** になっていることを確認する
6. 以下のオプションを必要に応じて確認する：

   | 項目 | 推奨設定 | 説明 |
   |------|---------|------|
   | **Confirm email** | ON | ユーザーがメールアドレスを確認してからログインできるようにする |
   | **Secure email change** | ON | メールアドレス変更時に確認メールを送る |
   | **Secure password change** | ON | パスワード変更時に確認メールを送る |

7. 変更した場合は **「Save」** をクリックする

> **補足:** 開発中に確認メールが面倒な場合は、「Confirm email」を一時的に OFF にしてもOKです。ただし、本番環境では必ず ON にしてください。

---

## 6. .env.local ファイルの作成

アプリが Supabase に接続するための設定情報を、環境変数ファイルに保存します。

1. ターミナル（コマンドライン）を開く
2. AnkiPad プロジェクトの `web/` ディレクトリに移動する：
   ```bash
   cd ~/Documents/vibe-coding/AnkiPad/web
   ```
3. `.env.local` ファイルを作成する：
   ```bash
   touch .env.local
   ```
4. テキストエディタで `.env.local` を開き、以下の内容を入力する：
   ```
   NEXT_PUBLIC_SUPABASE_URL=ここにProject URLを貼り付ける
   NEXT_PUBLIC_SUPABASE_ANON_KEY=ここにanon keyを貼り付ける
   ```

   **具体的な例：**
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmn.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxxx...
   ```

5. ファイルを保存する

### .gitignore の確認

`.env.local` には秘密の情報が含まれるため、**Git にコミットしてはいけません**。

`web/` ディレクトリ内の `.gitignore` ファイルに以下の行があることを確認してください：

```
.env.local
.env*.local
```

> **補足:** Next.js プロジェクトを `create-next-app` で作成した場合は、`.gitignore` に最初から含まれています。念のため確認しましょう。

---

## セットアップ完了チェックリスト

すべての手順が完了したか確認しましょう：

- [ ] Supabase アカウントを作成した
- [ ] AnkiPad プロジェクトを作成した（Region: Northeast Asia (Tokyo)）
- [ ] Project URL と anon key をメモした
- [ ] Google Cloud Console でプロジェクトを作成した
- [ ] OAuth 同意画面を設定した
- [ ] OAuth クライアント ID を作成した（リダイレクト URI に Supabase の Callback URL を設定済み）
- [ ] Supabase の Google Provider に Client ID と Client Secret を入力した
- [ ] メール＋パスワード認証が有効になっていることを確認した
- [ ] `web/.env.local` ファイルを作成し、URL と anon key を設定した
- [ ] `.env.local` が `.gitignore` に含まれていることを確認した

---

## トラブルシューティング

### Google ログインがうまくいかない場合

- **「redirect_uri_mismatch」エラーが出る**
  - Google Cloud Console の「承認済みのリダイレクト URI」に設定した URL が、Supabase の Callback URL と完全に一致しているか確認してください（末尾のスラッシュの有無も重要です）

- **OAuth 同意画面で「アプリは確認されていません」と表示される**
  - 開発中は正常な動作です。「詳細」→「（安全でないページ）に移動」をクリックして進めてください
  - 本番公開時には Google に審査を申請する必要があります

### 接続がうまくいかない場合

- `.env.local` の値にスペースや改行が入っていないか確認してください
- `NEXT_PUBLIC_` のプレフィックスが正しく付いているか確認してください（これがないとブラウザ側で読み取れません）
- `.env.local` を変更した後は、開発サーバーを再起動してください（`Ctrl+C` で停止 → `npm run dev` で再起動）
