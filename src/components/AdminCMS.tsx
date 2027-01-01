import { useState, useEffect } from "react";
import LoginForm from "./admin/LoginForm";
import ScenePicker from "./admin/ScenePicker";
import RichEditor from "./RichEditor";
import { input, label, btnOutline, btnGhost } from "./admin/styles";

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
    if (res.ok) { setAuthed(true); loadPosts(); }
    else setAuthError("Wrong password");
  }

  async function loadPosts() {
    const res = await fetch("/api/admin/posts");
    if (res.ok) setPosts(await res.json());
  }

  async function loadPostContent(post: PostRow) {
    setEditId(post.id);
    setSlug(post.slug);
    setTitle(post.title);
    setDescription(post.description || "");
    setCategory(post.category);
    setTags(post.tags.join(", "));
    setDraft(post.draft);
    setView("edit");
    setStatus("Loading content...");
    const res = await fetch(`/api/admin/post-content?id=${post.id}`);
    if (res.ok) { const data = await res.json(); setContent(data.content || ""); }
    setStatus("");
  }

  function newPost() {
    setEditId(null); setSlug(""); setTitle(""); setDescription("");
    setCategory("personal"); setTags(""); setDraft(true); setContent(""); setStatus(""); setView("edit");
  }

  function generateSlug(t: string) {
    return t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  async function save() {
    if (!slug || !title) { setStatus("Slug and title are required"); return; }
    setSaving(true); setStatus("Saving...");
    const res = await fetch("/api/admin/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editId || undefined, slug, title, description, content, category,
        tags: tags.split(",").map(t => t.trim()).filter(Boolean), draft,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) { setEditId(data.id); setStatus(draft ? "Draft saved!" : "Published!"); loadPosts(); }
    else setStatus(`Error: ${data.error}`);
  }

  async function deletePost(id: string) {
    if (!confirm("Delete this post?")) return;
    await fetch("/api/admin/posts", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    loadPosts();
    if (editId === id) { newPost(); setView("list"); }
  }

  if (!authed) {
    return <LoginForm password={password} setPassword={setPassword} error={authError} onLogin={login} />;
  }

  if (view === "list") {
    return (
      <div style={{ padding: "32px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <p className="font-display" style={{ fontSize: "14px", color: "hsl(270 91% 75%)" }}>
            $ blog-admin — {posts.length} posts
          </p>
          <button onClick={newPost} style={btnOutline}>+ new post</button>
        </div>

        <ScenePicker password={password} />

        {posts.length === 0 ? (
          <p style={{ ...label, textAlign: "center", padding: "60px 0", fontSize: "13px" }}>
            No posts yet. Click "+ new post" to write your first one.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {posts.map(post => (
              <div key={post.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px", border: "1px solid hsl(0 0% 14.9%)", borderRadius: "8px" }}>
                <div style={{ cursor: "pointer", flex: 1 }} onClick={() => loadPostContent(post)}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "15px", color: "hsl(0 0% 98%)" }}>{post.title}</span>
                    <span style={{ fontSize: "10px", padding: "2px 6px", borderRadius: "4px", backgroundColor: post.draft ? "hsl(0 0% 14.9%)" : "hsl(270 91% 75% / 0.15)", color: post.draft ? "hsl(0 0% 64%)" : "hsl(270 91% 75%)" }}>
                      {post.draft ? "draft" : "published"}
                    </span>
                  </div>
                  <span style={{ fontSize: "12px", color: "hsl(0 0% 40%)" }}>{post.slug}</span>
                </div>
                <button onClick={() => deletePost(post.id)} style={{ ...btnGhost, color: "hsl(0 62% 50%)" }}>delete</button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Edit view
  return (
    <div style={{ padding: "32px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <button onClick={() => setView("list")} style={btnGhost}>← back to posts</button>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {status && <span style={{ fontSize: "12px", color: "hsl(0 0% 40%)" }}>{status}</span>}
          <button onClick={save} disabled={saving} style={btnOutline}>
            {saving ? "saving..." : draft ? "save draft" : "publish"}
          </button>
        </div>
      </div>

      <div style={{ marginBottom: "16px" }}>
        <label style={label}>title</label>
        <input
          value={title}
          onChange={e => { setTitle(e.target.value); if (!editId) setSlug(generateSlug(e.target.value)); }}
          placeholder="Post title"
          style={input}
        />
      </div>

      <div style={{ marginBottom: "16px" }}>
        <label style={label}>slug</label>
        <input value={slug} onChange={e => setSlug(e.target.value)} placeholder="post-slug" style={input} />
      </div>

      <div style={{ marginBottom: "16px" }}>
        <label style={label}>description</label>
        <input value={description} onChange={e => setDescription(e.target.value)} placeholder="A short summary" style={input} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "12px", marginBottom: "24px" }}>
        <div>
          <label style={label}>category</label>
          <select value={category} onChange={e => setCategory(e.target.value)} style={input}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label style={label}>tags (comma-separated)</label>
          <input value={tags} onChange={e => setTags(e.target.value)} placeholder="robotics, build-log" style={input} />
        </div>
        <div style={{ display: "flex", alignItems: "end" }}>
          <label style={{ ...label, display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "12px" }}>
            <input type="checkbox" checked={draft} onChange={e => setDraft(e.target.checked)} />
            draft
          </label>
        </div>
      </div>

      <RichEditor content={content} onChange={setContent} />
    </div>
  );
}
