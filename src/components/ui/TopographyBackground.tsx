import Topography from "../Topography.jsx";

/** Topography contour-line background for the footer links area. */
export default function TopographyBackground() {
  return (
    <div className="absolute inset-0 z-0" style={{ width: "100%", height: "100%" }}>
      <Topography
        color="#4f7cff"
        lineCount={22}
        lineWidth={1.2}
        elevation={1}
        foreground={0.2}
        tilt={32}
        speed={0.25}
        direction="forward"
        glow={0.6}
        depthOfField={0.4}
        fog={0.35}
        hoverEffect="lift"
        clickEffect="pulse"
        majorLines
        scale={1}
        detail={0.35}
        morph={0.2}
        brightness={1}
        markers="none"
        glitch={0}
        opacity={1}
        mouseInteraction
        mouseRadius={1}
        mouseStrength={0.6}
        trail={0.3}
        parallax={0.5}
        intro
        lightMode={false}
      />
    </div>
  );
}
