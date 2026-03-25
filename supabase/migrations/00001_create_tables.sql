-- AnkiPad: テーブル作成マイグレーション
-- Supabase の SQL Editor で実行する

-- ========================================
-- 1. decks テーブル（デッキ）
-- ========================================
CREATE TABLE decks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========================================
-- 2. cards テーブル（フラッシュカード）
-- ========================================
CREATE TABLE cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  deck_id UUID NOT NULL REFERENCES decks(id) ON DELETE CASCADE,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  memo TEXT,
  next_review_date DATE NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '1 day'),
  repetition_stage INTEGER NOT NULL DEFAULT 0,
  total_reviews INTEGER NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========================================
-- 3. review_logs テーブル（復習ログ）
-- ========================================
CREATE TABLE review_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  card_id UUID NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  result TEXT NOT NULL CHECK (result IN ('again', 'hard', 'good')),
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========================================
-- 4. インデックス（検索の高速化）
-- ========================================
CREATE INDEX idx_cards_user_id ON cards(user_id);
CREATE INDEX idx_cards_deck_id ON cards(deck_id);
CREATE INDEX idx_cards_next_review ON cards(user_id, next_review_date);
CREATE INDEX idx_review_logs_card_id ON review_logs(card_id);

-- ========================================
-- 5. RLS（Row Level Security）有効化
-- ========================================
ALTER TABLE decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_logs ENABLE ROW LEVEL SECURITY;

-- ========================================
-- 6. RLS ポリシー: 自分のデータのみアクセス可能
-- ========================================

-- decks
CREATE POLICY "Users can view own decks"
  ON decks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own decks"
  ON decks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own decks"
  ON decks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own decks"
  ON decks FOR DELETE USING (auth.uid() = user_id);

-- cards
CREATE POLICY "Users can view own cards"
  ON cards FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own cards"
  ON cards FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own cards"
  ON cards FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own cards"
  ON cards FOR DELETE USING (auth.uid() = user_id);

-- review_logs
CREATE POLICY "Users can view own review_logs"
  ON review_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own review_logs"
  ON review_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ========================================
-- 7. updated_at 自動更新トリガー
-- ========================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER decks_updated_at
  BEFORE UPDATE ON decks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER cards_updated_at
  BEFORE UPDATE ON cards
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
