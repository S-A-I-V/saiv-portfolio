/**
 * SAIDEEP in ANSI Regular — nav logo with blinking terminal cursor
 * and diagonal ASCII-block shine sweep.
 */
export default function NavLogo() {
  return (
    <a href="/" className="relative inline-block group" aria-label="SAIDEEP — Home">
      {/* Text container — isolate creates a stacking context for mix-blend-mode */}
      <div className="relative isolate">
        <pre
          className="leading-none select-none text-[var(--color-primary)]"
          style={{ fontSize: "5.5px", lineHeight: 1.1, fontFamily: 'var(--font-display)' }}
          aria-hidden="true"
        >{`███████  █████  ██ ██████  ███████ ███████ ██████ 
██      ██   ██ ██ ██   ██ ██      ██      ██   ██
███████ ███████ ██ ██   ██ █████   █████   ██████ 
     ██ ██   ██ ██ ██   ██ ██      ██      ██     
███████ ██   ██ ██ ██████  ███████ ███████ ██     `}</pre>

        {/* Diagonal shine — chunky white block area sweeps across the text */}
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden"
          style={{ mixBlendMode: "lighten" }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "200%",
              height: "200%",
              background: "linear-gradient(115deg, transparent 38%, rgba(255,255,255,0.85) 43%, rgba(255,255,255,1) 48%, rgba(255,255,255,1) 52%, rgba(255,255,255,0.85) 57%, transparent 62%)",
              animation: "ascii-shine 5s ease-in-out infinite",
            }}
          />
        </div>
      </div>

      {/* Terminal cursor — horizontal bar at the bottom */}
      <span
        style={{
          display: "block",
          width: "8px",
          height: "2px",
          backgroundColor: "var(--color-primary)",
          marginLeft: "auto",
          marginTop: "1px",
          animation: "blink 1s step-end infinite",
        }}
      />

      <style>{`
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
        @keyframes ascii-shine {
          0% { transform: translateX(-100%) translateY(-100%); }
          30% { transform: translateX(100%) translateY(100%); }
          30.1%, 100% { transform: translateX(100%) translateY(100%); opacity: 0; }
        }
      `}</style>
    </a>
  );
}
