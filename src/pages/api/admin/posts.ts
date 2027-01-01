export const prerender = false;

import type { APIRoute } from "astro";

const GITHUB_TOKEN = import.meta.env.GITHUB_TOKEN;
const REPO = "S-A-I-V/saiv-portfolio";
const BRANCH = "feat/initial-scaffold";

function isAuthed(request: Request, cookies: any): boolean {
  return cookies.get("saiv-admin")?.value === "authenticated";
}

// List all posts
export const GET: APIRoute = async ({ cookies, request }) => {
  const headers = { "Content-Type": "application/json" };
  if (!isAuthed(request, cookies)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers,
    });
  }

  try {
    const res = await fetch(
      `https://api.github.com/repos/${REPO}/contents/src/content/posts?ref=${BRANCH}`,
      {
        headers: {
          Authorization: `Bearer ${GITHUB_TOKEN}`,
          Accept: "application/vnd.github.v3+json",
        },
      },
    );

    if (!res.ok) {
      return new Response(
        JSON.stringify({ error: "Failed to fetch posts", status: res.status }),
        { status: 502, headers },
      );
    }

    const files = await res.json();
    const posts = files
      .filter((f: any) => f.name.endsWith(".mdx"))
      .map((f: any) => ({ name: f.name, path: f.path, sha: f.sha }));

    return new Response(JSON.stringify(posts), { status: 200, headers });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Failed to list posts" }),
      { status: 500, headers },
    );
  }
};

// Create or update a post
export const POST: APIRoute = async ({ request, cookies }) => {
  const headers = { "Content-Type": "application/json" };
  if (!isAuthed(request, cookies)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers,
    });
  }

  try {
    const { filename, content, sha, message } = await request.json();

    if (!filename || !content) {
      return new Response(
        JSON.stringify({ error: "filename and content required" }),
        { status: 400, headers },
      );
    }

    const slug = filename.endsWith(".mdx") ? filename : `${filename}.mdx`;
    const path = `src/content/posts/${slug}`;

    const body: Record<string, string> = {
      message: message || `blog: ${sha ? "update" : "publish"} ${slug}`,
      content: Buffer.from(content).toString("base64"),
      branch: BRANCH,
    };

    // Include sha for updates (required by GitHub API)
    if (sha) body.sha = sha;

    const res = await fetch(
      `https://api.github.com/repos/${REPO}/contents/${path}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${GITHUB_TOKEN}`,
          Accept: "application/vnd.github.v3+json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      },
    );

    if (!res.ok) {
      const err = await res.json();
      return new Response(
        JSON.stringify({ error: err.message || "GitHub API error" }),
        { status: res.status, headers },
      );
    }

    const result = await res.json();
    return new Response(
      JSON.stringify({
        success: true,
        sha: result.content.sha,
        path: result.content.path,
      }),
      { status: 200, headers },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Failed to save post" }),
      { status: 500, headers },
    );
  }
};
