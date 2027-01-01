import { useState, useEffect } from "react";
import { SCENES, type SceneId } from "./SceneBackground";

const STORAGE_KEY = "saiv-dev-hero-scene";

/**
 * Floating dev toolbar — only rendered in dev mode.
 * Lets you switch hero scenes, preview all ascii-things backgrounds,
 * and test admin features without Supabase.
 *
 * Selection persists in localStorage across reloads.
 */
export default function DevToolbar({ onSceneChange }: { onSceneChange: (id: SceneId) => void }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<SceneId>("fluid");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as SceneId | null;
    if (stored && stored in SCENES) {
      setCurrent(stored);
      onSceneChange(stored);
    }
  }, [onSceneChange]);

  function pick(id: SceneId) {
    setCurrent(id);
    localStorage.setItem(STORAGE_KEY, id);
    onSceneChange(id);
  }

  return (
    <div style={{ position: "fixed", bottom: 16, right: 16, zIndex: 9999, fontFamily: "var(--font-display, monospace)", fontSize: 12 }}>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: 40, height: 40, borderRadius: "50%",
          background: "hsl(270 91% 75%)", color: "#000", border: "none",
          cursor: "pointer", fontWeight: 700, fontSize: 16,
          boxShadow: "0 2px 12px rgba(142,72,255,0.4)",
        }}
        title="Dev Toolbar"
      >
        ⚙
      </button>

      {open && (
        <div style={{
          position: "absolute", bottom: 52, right: 0,
          width: 260, maxHeight: "70vh", overflowY: "auto",
          background: "#111", border: "1px solid #333", borderRadius: 8,
          padding: 12, boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
        }}>
          <div style={{ color: "#888", marginBottom: 8, fontSize: 10, textTransform: "uppercase", letterSpacing: 1 }}>
            Hero Background
          </div>

          {Object.entries(SCENES).map(([id, { label, lib }]) => (
            <button
              key={id}
              onClick={() => pick(id as SceneId)}
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                width: "100%", textAlign: "left",
                padding: "8px 10px", marginBottom: 2, borderRadius: 6, border: "none",
                cursor: "pointer", transition: "background 0.15s",
                background: current === id ? "hsl(270 91% 75% / 0.15)" : "transparent",
                color: current === id ? "hsl(270 91% 75%)" : "#aaa",
              }}
            >
              <span>{label}</span>
              <span style={{ fontSize: 9, color: "#666" }}>{lib}</span>
            </button>
          ))}

          <div style={{ borderTop: "1px solid #333", marginTop: 8, paddingTop: 8, color: "#555", fontSize: 10 }}>
            dev only · stored in localStorage
          </div>
        </div>
      )}
    </div>
  );
}

/** Read the dev scene from localStorage (for SSR-compatible initial render) */
export function getDevScene(): SceneId {
  if (typeof window === "undefined") return "fluid";
  const stored = localStorage.getItem(STORAGE_KEY) as SceneId | null;
  return stored && stored in SCENES ? stored : "fluid";
}
