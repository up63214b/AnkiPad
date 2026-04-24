-- AnkiPad: ユーザーごとのデフォルトデッキを保証する

-- 同じユーザーが同名デッキを複数持てないようにする
CREATE UNIQUE INDEX IF NOT EXISTS decks_user_id_name_key
  ON decks(user_id, name);

-- 既存ユーザーにデフォルトデッキ「一般」を補完
INSERT INTO decks (user_id, name)
SELECT id, '一般'
FROM auth.users
ON CONFLICT (user_id, name) DO NOTHING;

-- 新規ユーザー作成時にデフォルトデッキを自動作成
CREATE OR REPLACE FUNCTION create_default_deck_for_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.decks (user_id, name)
  VALUES (NEW.id, '一般')
  ON CONFLICT (user_id, name) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public;

DROP TRIGGER IF EXISTS create_default_deck_on_signup ON auth.users;

CREATE TRIGGER create_default_deck_on_signup
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION create_default_deck_for_new_user();
