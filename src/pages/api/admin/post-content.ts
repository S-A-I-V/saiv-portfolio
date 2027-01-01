export const prerender = false;

import type { APIRoute } from "astro";
import { getAdminClient } from "../../../utils/supabase";

export const GET: APIRoute = async ({ url, cookies }) => {
  const headers = { "Content-Type": "application/json" };
  if (cookies.get("saiv-admin")?.value !== "authenticated") {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers });
  }

  const id = url.searchParams.get("id");
  if (!id) return new Response(JSON.stringify({ error: "id required" }), { status: 400, headers });

  const supabase = getAdminClient();
  const { data, error } = await supabase.from("posts").select("content").eq("id", id).single();

  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500, headers });
  return new Response(JSON.stringify({ content: data.content }), { status: 200, headers });
};
