export const prerender = false;

import type { APIRoute } from "astro";

export const POST: APIRoute = async ({ request, cookies }) => {
  const headers = { "Content-Type": "application/json" };

  try {
    const { password } = await request.json();
    const adminPassword = import.meta.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      return new Response(
        JSON.stringify({ error: "Admin not configured" }),
        { status: 503, headers },
      );
    }

    if (password !== adminPassword) {
      return new Response(
        JSON.stringify({ error: "Wrong password" }),
        { status: 401, headers },
      );
    }

    // Set a simple session cookie (httpOnly, secure in prod)
    cookies.set("saiv-admin", "authenticated", {
      path: "/",
      httpOnly: true,
      secure: import.meta.env.PROD,
      sameSite: "strict",
      maxAge: 60 * 60 * 8, // 8 hours
    });

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers },
    );
  } catch {
    return new Response(
      JSON.stringify({ error: "Invalid request" }),
      { status: 400, headers },
    );
  }
};
