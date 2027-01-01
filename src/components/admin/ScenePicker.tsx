import { useState, useEffect } from "react";
import { SCENES, type SceneId } from "../ui/SceneBackground";
import { input, label } from "./styles";

interface Props {
  password: string;
}

export default function ScenePicker({ password }: Props) {
  const [heroScene, setHeroScene] = useState<SceneId>("fluid");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((s) => {
        if (s.hero_scene && s.hero_scene in SCENES) setHeroScene(s.hero_scene as SceneId);
      })
      .catch(() => {});
  }, []);

  async function saveScene(id: SceneId) {
    setHeroScene(id);
    setSaving(true);
    await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, key: "hero_scene", value: id }),
    }).catch(() => {});
    setSaving(false);
  }

  return (
    <div style={{ marginBottom: "24px", padding: "16px", border: "1px solid hsl(0 0% 14.9%)", borderRadius: "8px" }}>
      <p style={{ ...label, marginBottom: "8px" }}>
        hero background {saving && "· saving..."}
      </p>
      <select value={heroScene} onChange={(e) => saveScene(e.target.value as SceneId)} style={input}>
        {Object.entries(SCENES).map(([id, { label: lbl }]) => (
          <option key={id} value={id}>{lbl}</option>
        ))}
      </select>
    </div>
  );
}
