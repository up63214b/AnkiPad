// Supabase のテーブル構造に対応する型定義

export type ReviewResult = "again" | "hard" | "good";

export interface Deck {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Card {
  id: string;
  user_id: string;
  deck_id: string;
  front: string;
  back: string;
  memo: string | null;
  next_review_date: string; // YYYY-MM-DD
  repetition_stage: number;
  total_reviews: number;
  correct_count: number;
  created_at: string;
  updated_at: string;
}

export interface ReviewLog {
  id: string;
  user_id: string;
  card_id: string;
  result: ReviewResult;
  reviewed_at: string;
}

// カード + デッキ名を含む表示用の型
export interface CardWithDeck extends Card {
  deck: Pick<Deck, "name">;
}
