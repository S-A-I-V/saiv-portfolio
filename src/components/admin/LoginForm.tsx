import { input, btnOutline } from "./styles";

interface Props {
  password: string;
  setPassword: (v: string) => void;
  error: string;
  onLogin: () => void;
}

export default function LoginForm({ password, setPassword, error, onLogin }: Props) {
  return (
    <div style={{ maxWidth: 360, margin: "120px auto", textAlign: "center" }}>
      <p className="font-display" style={{ fontSize: "14px", color: "hsl(0 0% 40%)", marginBottom: "24px" }}>
        admin login
      </p>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onLogin()}
        placeholder="admin password"
        autoFocus
        style={{ ...input, marginBottom: "12px" }}
      />
      {error && (
        <p style={{ color: "hsl(0 62% 50%)", fontSize: "13px", marginBottom: "12px" }}>{error}</p>
      )}
      <button onClick={onLogin} style={btnOutline}>
        login →
      </button>
    </div>
  );
}
