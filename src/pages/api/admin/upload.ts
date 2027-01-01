export const prerender = false;

import type { APIRoute } from "astro";
import { getAdminClient } from "../../../utils/supabase";

export const POST: APIRoute = async ({ request, cookies }) => {
  const headers = { "Content-Type": "application/json" };
  if (cookies.get("saiv-admin")?.value !== "authenticated") {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    if (!file) {
      return new Response(JSON.stringify({ error: "No file provided" }), { status: 400, headers });
    }

    const ext = file.name.split(".").pop();
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const buffer = await file.arrayBuffer();

    const supabase = getAdminClient();
    const { error } = await supabase.storage
      .from("blog-images")
      .upload(filename, buffer, { contentType: file.type, upsert: false });

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 500, headers });
    }

    const { data: urlData } = supabase.storage.from("blog-images").getPublicUrl(filename);

    return new Response(
      JSON.stringify({ url: urlData.publicUrl }),
      { status: 200, headers },
    );
  } catch {
    return new Response(JSON.stringify({ error: "Upload failed" }), { status: 500, headers });
  }
};
