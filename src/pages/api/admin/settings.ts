import type { APIRoute } from "astro";
import { getAdminClient } from "../../../utils/supabase";

export const GET: APIRoute = async () => {
  const defaults = { hero_scene: "fluid" };
  try {
    const supabase = getAdminClient();
    if (!supabase) return new Response(JSON.stringify(defaults), { headers: { "Content-Type": "application/json" } });

    const { data } = await supabase.from("site_settings").select("key, value").order("key");
    const settings: Record<string, string> = { ...defaults };
    data?.forEach((row: { key: string; value: string }) => { settings[row.key] = row.value; });
    return new Response(JSON.stringify(settings), { headers: { "Content-Type": "application/json" } });
  } catch {
    return new Response(JSON.stringify(defaults), { headers: { "Content-Type": "application/json" } });
  }
};

export const POST: APIRoute = async ({ request }) => {
  const adminPw = import.meta.env.ADMIN_PASSWORD;
  const body = await request.json();
  const { password, key, value } = body;

  if (!adminPw || password !== adminPw) return new Response("Unauthorized", { status: 401 });

  const supabase = getAdminClient();
  if (!supabase) return new Response(JSON.stringify({ error: "No database configured" }), { status: 500, headers: { "Content-Type": "application/json" } });

  const { error } = await supabase
    .from("site_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });

  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { "Content-Type": "application/json" } });
  return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
};
