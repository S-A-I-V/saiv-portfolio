import { useState, useEffect } from "react";
import RichEditor from "./RichEditor";

const CATEGORIES = ["robotics", "drones", "electronics", "software", "personal"];

interface PostRow {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: string;
  tags: string[];
  draft: boolean;
  pub_date: string | null;
  updated_at: string;
}

export default function AdminCMS() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [view, setView] = useState<"list" | "edit">("list");

  // Post fields
  const [editId, setEditId] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("personal");
  const [tags, setTags] = useState("");
  const [draft, setDraft] = useState(true);
  const [content, setContent] = useState("");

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
    if (res.ok) setPosts(await res.json());
  }

  async function loadPostContent(post: PostRow) {
    // Fetch full post content from Supabase directly via API
    const res = await fetch(`/api/admin/posts?id=${post.id}`);
    // We'll use a separate endpoint or just load from the list
    // For now, set what we have and fetch content
    setEditId(post.id);
    setSlug(post.slug);
    setTitle(post.title);
    setDescription(post.description || "");
    setCategory(post.category);
    setTags(post.tags.join(", "));
    setDraft(post.draft);
    setView("edit");
    setStatus("Loading content...");

    // Fetch full content via a query param
    const fullRes = await fetch(`/api/admin/post-content?id=${post.id}`);
    if (fullRes.ok) {
      const data = await fullRes.json();
      setContent(data.content || "");
    }
    setStatus("");
  }

  function newPost() {
    setEditId(null);
    setSlug("");
    setTitle("");
    setDescription("");
    setCategory("personal");
    setTags("");
    setDraft(true);
    setContent("");
    setStatus("");
    setView("edit");
  }

  function generateSlug(t: string) {
    return t
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  async function save() {
    if (!slug || !title) {
      setStatus("Slug and title are required");
      return;
    }
    setSaving(true);
    setStatus("Saving...");

    const res = await fetch("/api/admin/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editId || undefined,
        slug,
        title,
        description,
        content,
        category,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        draft,
      }),
    });

    const data = await res.json();
    setSaving(false);

    if (res.ok) {
      setEditId(data.id);
      setStatus(draft ? "Draft saved!" : "Published!");
      loadPosts();
    } else {
      setStatus(`Error: ${data.error}`);
    }
  }

  async function deletePost(id: string) {
    if (!confirm("Delete this post?")) return;
    await fetch("/api/admin/posts", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadPosts();
    if (editId === id) {
      newPost();
      setView("list");
    }
  }

  // Login screen
  if (!authed) {
    return (
      <div className="mx-auto max-w-sm py-20">
        <p style={{ fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--color-terminal-green)", marginBottom: "16px" }}>
          $ sudo authenticate
        </p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && login()}
          placeholder="admin password"
          autoFocus
          style={{
            width: "100%",
            fontFamily: "var(--font-mono)",
            fontSize: "14px",
            padding: "10px 16px",
            border: "1px solid var(--color-border)",
            borderRadius: "6px",
            backgroundColor: "var(--color-bg-secondary)",
            color: "var(--color-text-primary)",
            marginBottom: "12px",
          }}
        />
        {authError && (
          <p style={{ color: "var(--color-terminal-red)", fontSize: "13px", marginBottom: "12px" }}>
            {authError}
          </p>
        )}
        <button onClick={login} style={{ fontFamily: "var(--font-mono)", fontSize: "14px", padding: "8px 20px", border: "1px solid var(--color-terminal-green)", borderRadius: "6px", color: "var(--color-terminal-green)", backgroundColor: "transparent", cursor: "pointer" }}>
          login →
        </button>
      </div>
    );
  }

  // Post list view
  if (view === "list") {
    return (
      <div style={{ padding: "32px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <p style={{ fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--color-terminal-green)" }}>
            $ blog-admin — {posts.length} posts
          </p>
          <button onClick={newPost} style={{ fontFamily: "var(--font-mono)", fontSize: "13px", padding: "6px 16px", border: "1px solid var(--color-terminal-green)", borderRadius: "6px", color: "var(--color-terminal-green)", backgroundColor: "transparent", cursor: "pointer" }}>
            + new post
          </button>
        </div>

        {posts.length === 0 ? (
          <p style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--color-text-muted)", textAlign: "center", padding: "60px 0" }}>
            No posts yet. Click "+ new post" to write your first one.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {posts.map((post) => (
              <div key={post.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px", border: "1px solid var(--color-border)", borderRadius: "8px" }}>
                <div style={{ cursor: "pointer", flex: 1 }} onClick={() => loadPostContent(post)}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "15px", color: "var(--color-text-primary)" }}>
                      {post.title}
                    </span>
                    <span style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "10px",
                      padding: "2px 6px",
                      borderRadius: "4px",
                      backgroundColor: post.draft ? "rgba(255,176,0,0.1)" : "rgba(0,255,65,0.1)",
                      color: post.draft ? "var(--color-terminal-amber)" : "var(--color-terminal-green)",
                    }}>
                      {post.draft ? "draft" : "published"}
                    </span>
                  </div>
                  <p style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--color-text-muted)", marginTop: "4px" }}>
                    /{post.slug} · {post.category}
                  </p>
                </div>
                <button onClick={() => deletePost(post.id)} style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--color-terminal-red)", background: "none", border: "none", cursor: "pointer" }}>
                  delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Editor view
  return (
    <div style={{ padding: "32px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <button onClick={() => setView("list")} style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--color-text-muted)", background: "none", border: "none", cursor: "pointer" }}>
          ← back to posts
        </button>
        <div style={{ display: "flex", gap: "8px" }}>
          {status && <span style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--color-text-muted)", alignSelf: "center" }}>{status}</span>}
          <button onClick={save} disabled={saving} style={{
            fontFamily: "var(--font-mono)",
            fontSize: "13px",
            padding: "6px 16px",
            border: "1px solid var(--color-terminal-green)",
            borderRadius: "6px",
            color: "var(--color-terminal-green)",
            backgroundColor: "transparent",
            cursor: saving ? "wait" : "pointer",
            opacity: saving ? 0.5 : 1,
          }}>
            {saving ? "saving..." : draft ? "save draft" : "publish"}
          </button>
        </div>
      </div>

      {/* Metadata */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
        <div>
          <label style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--color-text-muted)", display: "block", marginBottom: "4px" }}>title</label>
          <input value={title} onChange={(e) => { setTitle(e.target.value); if (!editId) setSlug(generateSlug(e.target.value)); }} placeholder="My Blog Post" style={{ width: "100%", fontFamily: "var(--font-mono)", fontSize: "13px", padding: "8px 12px", border: "1px solid var(--color-border)", borderRadius: "6px", backgroundColor: "var(--color-bg-secondary)", color: "var(--color-text-primary)" }} />
        </div>
        <div>
          <label style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--color-text-muted)", display: "block", marginBottom: "4px" }}>slug (URL)</label>
          <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="my-blog-post" style={{ width: "100%", fontFamily: "var(--font-mono)", fontSize: "13px", padding: "8px 12px", border: "1px solid var(--color-border)", borderRadius: "6px", backgroundColor: "var(--color-bg-secondary)", color: "var(--color-text-primary)" }} />
        </div>
      </div>

      <div style={{ marginBottom: "16px" }}>
        <label style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--color-text-muted)", display: "block", marginBottom: "4px" }}>description</label>
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A short summary" style={{ width: "100%", fontFamily: "var(--font-mono)", fontSize: "13px", padding: "8px 12px", border: "1px solid var(--color-border)", borderRadius: "6px", backgroundColor: "var(--color-bg-secondary)", color: "var(--color-text-primary)" }} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "12px", marginBottom: "24px" }}>
        <div>
          <label style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--color-text-muted)", display: "block", marginBottom: "4px" }}>category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: "100%", fontFamily: "var(--font-mono)", fontSize: "13px", padding: "8px 12px", border: "1px solid var(--color-border)", borderRadius: "6px", backgroundColor: "var(--color-bg-secondary)", color: "var(--color-text-primary)" }}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--color-text-muted)", display: "block", marginBottom: "4px" }}>tags (comma-separated)</label>
          <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="robotics, build-log" style={{ width: "100%", fontFamily: "var(--font-mono)", fontSize: "13px", padding: "8px 12px", border: "1px solid var(--color-border)", borderRadius: "6px", backgroundColor: "var(--color-bg-secondary)", color: "var(--color-text-primary)" }} />
        </div>
        <div style={{ display: "flex", alignItems: "end" }}>
          <label style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--color-text-muted)", display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
            <input type="checkbox" checked={draft} onChange={(e) => setDraft(e.target.checked)} />
            draft
          </label>
        </div>
      </div>

      {/* Rich text editor */}
      <RichEditor content={content} onChange={setContent} />
    </div>
  );
}
