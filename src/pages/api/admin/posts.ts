export const prerender = false;

import type { APIRoute } from "astro";
import { getAdminClient } from "../../../utils/supabase";

function isAuthed(cookies: any): boolean {
  return cookies.get("saiv-admin")?.value === "authenticated";
}

// List all posts (including drafts for admin)
export const GET: APIRoute = async ({ cookies }) => {
  const headers = { "Content-Type": "application/json" };
  if (!isAuthed(cookies)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers });
  }
  const supabase = getAdminClient();
  const { data, error } = await supabase
    .from("posts")
    .select("id, slug, title, description, category, tags, draft, pub_date, updated_at")
    .order("created_at", { ascending: false });

  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500, headers });
  return new Response(JSON.stringify(data), { status: 200, headers });
};

// Create or update a post
export const POST: APIRoute = async ({ request, cookies }) => {
  const headers = { "Content-Type": "application/json" };
  if (!isAuthed(cookies)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers });
  }

  try {
    const body = await request.json();
    const { id, slug, title, description, content, category, tags, hero_image, draft } = body;

    if (!slug || !title) {
      return new Response(JSON.stringify({ error: "slug and title required" }), { status: 400, headers });
    }

    const supabase = getAdminClient();
    const postData = {
      slug,
      title,
      description: description || null,
      content: content || "",
      category: category || "personal",
      tags: tags || [],
      hero_image: hero_image || null,
      draft: draft ?? true,
      pub_date: draft ? null : new Date().toISOString(),
    };

    let result;
    if (id) {
      result = await supabase.from("posts").update(postData).eq("id", id).select().single();
    } else {
      result = await supabase.from("posts").insert(postData).select().single();
    }

    if (result.error) {
      return new Response(JSON.stringify({ error: result.error.message }), { status: 500, headers });
    }
    return new Response(JSON.stringify(result.data), { status: 200, headers });
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request" }), { status: 400, headers });
  }
};

// Delete a post
export const DELETE: APIRoute = async ({ request, cookies }) => {
  const headers = { "Content-Type": "application/json" };
  if (!isAuthed(cookies)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers });
  }
  try {
    const { id } = await request.json();
    const supabase = getAdminClient();
    const { error } = await supabase.from("posts").delete().eq("id", id);
    if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500, headers });
    return new Response(JSON.stringify({ success: true }), { status: 200, headers });
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request" }), { status: 400, headers });
  }
};
