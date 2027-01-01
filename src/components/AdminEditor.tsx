import { useState, useEffect } from "react";

const CATEGORIES = [
  "robotics",
  "drones",
  "electronics",
  "software",
  "personal",
] as const;

interface Post {
  name: string;
  path: string;
  sha: string;
}

export default function AdminEditor() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [posts, setPosts] = useState<Post[]>([]);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  // Post fields
  const [filename, setFilename] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("personal");
  const [tags, setTags] = useState("");
  const [draft, setDraft] = useState(false);
  const [body, setBody] = useState("");
  const [editSha, setEditSha] = useState<string | null>(null);

  async function login() {
    setAuthError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setAuthed(true);
      loadPosts();
    } else {
      setAuthError("Wrong password");
    }
  }

  async function loadPosts() {
    const res = await fetch("/api/admin/posts");
    if (res.ok) {
      setPosts(await res.json());
    }
  }

  async function loadPost(post: Post) {
    const res = await fetch(
      `https://api.github.com/repos/S-A-I-V/saiv-portfolio/contents/${post.path}?ref=feat/initial-scaffold`,
    );
    if (!res.ok) return;
    const data = await res.json();
    const content = atob(data.content);

    // Parse frontmatter
    const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (match) {
      const fm = match[1];
      const getVal = (key: string) => {
        const m = fm.match(new RegExp(`^${key}:\\s*"?(.+?)"?$`, "m"));
        return m ? m[1] : "";
      };
      setTitle(getVal("title"));
      setDescription(getVal("description"));
      setCategory(getVal("category") || "personal");
      const tagMatch = fm.match(/tags:\s*\[(.+)\]/);
      setTags(
        tagMatch
          ? tagMatch[1].replace(/"/g, "").replace(/,\s*/g, ", ")
          : "",
      );
      setDraft(fm.includes("draft: true"));
      setBody(match[2].trim());
    }

    setFilename(post.name.replace(/\.mdx$/, ""));
    setEditSha(post.sha);
    setStatus(`Editing: ${post.name}`);
  }

  function buildMdx(): string {
    const tagList = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => `"${t}"`)
      .join(", ");

    return `---
title: "${title}"
description: "${description}"
pubDate: ${new Date().toISOString().split("T")[0]}
tags: [${tagList}]
category: "${category}"
draft: ${draft}
---

${body}
`;
  }

  async function publish() {
    if (!filename || !title || !body) {
      setStatus("Fill in filename, title, and body");
      return;
    }

    setSaving(true);
    setStatus("Saving...");

    const res = await fetch("/api/admin/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename,
        content: buildMdx(),
        sha: editSha || undefined,
      }),
    });

    const data = await res.json();
    setSaving(false);

    if (res.ok) {
      setStatus(
        `Published! Vercel will auto-deploy in ~60s.`,
      );
      setEditSha(data.sha);
      loadPosts();
    } else {
      setStatus(`Error: ${data.error}`);
    }
  }

  function newPost() {
    setFilename("");
    setTitle("");
    setDescription("");
    setCategory("personal");
    setTags("");
    setDraft(false);
    setBody("");
    setEditSha(null);
    setStatus("");
  }

  // Login screen
  if (!authed) {
    return (
      <div className="mx-auto max-w-sm py-20">
        <p
          className="mb-4 text-sm"
          style={{ fontFamily: "var(--font-mono)", color: "var(--color-terminal-green)" }}
        >
          $ sudo authenticate
        </p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && login()}
          placeholder="admin password"
          className="mb-3 w-full rounded border px-4 py-2.5 text-sm"
          style={{
            fontFamily: "var(--font-mono)",
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-bg-secondary)",
            color: "var(--color-text-primary)",
          }}
          autoFocus
        />
        {authError && (
          <p className="mb-3 text-sm" style={{ color: "var(--color-terminal-red)" }}>
            {authError}
          </p>
        )}
        <button
          onClick={login}
          className="rounded border px-4 py-2 text-sm"
          style={{
            fontFamily: "var(--font-mono)",
            borderColor: "var(--color-terminal-green)",
            color: "var(--color-terminal-green)",
          }}
        >
          login →
        </button>
      </div>
    );
  }

  // Editor
  return (
    <div className="py-8">
      <div className="mb-6 flex items-center justify-between">
        <p
          className="text-sm"
          style={{ fontFamily: "var(--font-mono)", color: "var(--color-terminal-green)" }}
        >
          $ blog-editor
        </p>
        <button
          onClick={newPost}
          className="rounded border px-3 py-1 text-xs"
          style={{
            fontFamily: "var(--font-mono)",
            borderColor: "var(--color-terminal-green)",
            color: "var(--color-terminal-green)",
          }}
        >
          + new post
        </button>
      </div>

      {/* Existing posts list */}
      {posts.length > 0 && (
        <div className="mb-8">
          <p
            className="mb-2 text-xs"
            style={{ fontFamily: "var(--font-mono)", color: "var(--color-text-muted)" }}
          >
            existing posts:
          </p>
          <div className="flex flex-wrap gap-2">
            {posts.map((p) => (
              <button
                key={p.sha}
                onClick={() => loadPost(p)}
                className="rounded border px-2 py-1 text-xs transition-colors hover:opacity-80"
                style={{
                  fontFamily: "var(--font-mono)",
                  borderColor: "var(--color-border)",
                  color: "var(--color-text-secondary)",
                }}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Editor form */}
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              className="mb-1 block text-xs"
              style={{ fontFamily: "var(--font-mono)", color: "var(--color-text-muted)" }}
            >
              filename (slug)
            </label>
            <input
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="my-blog-post"
              className="w-full rounded border px-3 py-2 text-sm"
              style={{
                fontFamily: "var(--font-mono)",
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-bg-secondary)",
                color: "var(--color-text-primary)",
              }}
            />
          </div>
          <div>
            <label
              className="mb-1 block text-xs"
              style={{ fontFamily: "var(--font-mono)", color: "var(--color-text-muted)" }}
            >
              category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
              style={{
                fontFamily: "var(--font-mono)",
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-bg-secondary)",
                color: "var(--color-text-primary)",
              }}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            className="mb-1 block text-xs"
            style={{ fontFamily: "var(--font-mono)", color: "var(--color-text-muted)" }}
          >
            title
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="My Blog Post Title"
            className="w-full rounded border px-3 py-2 text-sm"
            style={{
              fontFamily: "var(--font-mono)",
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-bg-secondary)",
              color: "var(--color-text-primary)",
            }}
          />
        </div>

        <div>
          <label
            className="mb-1 block text-xs"
            style={{ fontFamily: "var(--font-mono)", color: "var(--color-text-muted)" }}
          >
            description
          </label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A short summary of the post"
            className="w-full rounded border px-3 py-2 text-sm"
            style={{
              fontFamily: "var(--font-mono)",
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-bg-secondary)",
              color: "var(--color-text-primary)",
            }}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              className="mb-1 block text-xs"
              style={{ fontFamily: "var(--font-mono)", color: "var(--color-text-muted)" }}
            >
              tags (comma-separated)
            </label>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="robotics, combat, build-log"
              className="w-full rounded border px-3 py-2 text-sm"
              style={{
                fontFamily: "var(--font-mono)",
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-bg-secondary)",
                color: "var(--color-text-primary)",
              }}
            />
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 text-xs" style={{ fontFamily: "var(--font-mono)", color: "var(--color-text-muted)" }}>
              <input
                type="checkbox"
                checked={draft}
                onChange={(e) => setDraft(e.target.checked)}
              />
              save as draft (not published)
            </label>
          </div>
        </div>

        <div>
          <label
            className="mb-1 block text-xs"
            style={{ fontFamily: "var(--font-mono)", color: "var(--color-text-muted)" }}
          >
            content (markdown)
          </label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={20}
            placeholder="Write your blog post here in markdown..."
            className="w-full resize-y rounded border px-3 py-2 text-sm leading-relaxed"
            style={{
              fontFamily: "var(--font-mono)",
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-bg-secondary)",
              color: "var(--color-text-primary)",
            }}
          />
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={publish}
            disabled={saving}
            className="rounded border px-6 py-2.5 text-sm transition-all"
            style={{
              fontFamily: "var(--font-mono)",
              borderColor: "var(--color-terminal-green)",
              color: "var(--color-terminal-green)",
              opacity: saving ? 0.5 : 1,
            }}
          >
            {saving ? "saving..." : editSha ? "update post →" : "publish post →"}
          </button>
          {status && (
            <p className="text-xs" style={{ fontFamily: "var(--font-mono)", color: "var(--color-text-muted)" }}>
              {status}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
