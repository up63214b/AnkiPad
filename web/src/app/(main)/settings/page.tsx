import { createClient } from "@/lib/supabase/server";
import SettingsView from "./SettingsView";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: decks } = await supabase
    .from("decks")
    .select("*")
    .order("name");

  return (
    <SettingsView
      email={user?.email ?? ""}
      decks={decks ?? []}
    />
  );
}
