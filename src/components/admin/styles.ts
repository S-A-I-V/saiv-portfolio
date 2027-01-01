/** Shared inline style tokens for admin components (until admin gets its own UX layer). */

export const input: React.CSSProperties = {
  width: "100%",
  fontFamily: "var(--font-geist-mono), monospace",
  fontSize: "13px",
  padding: "8px 12px",
  border: "1px solid hsl(0 0% 14.9%)",
  borderRadius: "6px",
  backgroundColor: "hsl(0 0% 7%)",
  color: "hsl(0 0% 98%)",
};

export const label: React.CSSProperties = {
  fontFamily: "var(--font-geist-mono), monospace",
  fontSize: "11px",
  color: "hsl(0 0% 40%)",
  display: "block",
  marginBottom: "4px",
};

export const btnOutline: React.CSSProperties = {
  fontFamily: "var(--font-geist-mono), monospace",
  fontSize: "13px",
  padding: "6px 16px",
  border: "1px solid hsl(270 91% 75%)",
  borderRadius: "6px",
  color: "hsl(270 91% 75%)",
  backgroundColor: "transparent",
  cursor: "pointer",
};

export const btnGhost: React.CSSProperties = {
  fontFamily: "var(--font-geist-mono), monospace",
  fontSize: "12px",
  padding: "4px 10px",
  border: "none",
  borderRadius: "4px",
  color: "hsl(0 0% 64%)",
  backgroundColor: "transparent",
  cursor: "pointer",
};
